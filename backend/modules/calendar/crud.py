from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from uuid import UUID
from datetime import datetime, timedelta
from . import models, schemas
import uuid

# ============ EVENT CRUD ============
def create_event(db: Session, tenant_id: UUID, user_id: UUID, event: schemas.CalendarEventCreate) -> models.CalendarEvent:
    """Create a calendar event with attendees and alarms"""
    db_event = models.CalendarEvent(
        id=uuid.uuid4(),
        tenant_id=tenant_id,
        user_id=user_id,
        name=event.name,
        description=event.description,
        start=event.start,
        stop=event.stop,
        allday=event.allday,
        location=event.location,
        videocall_location=event.videocall_location,
        privacy=event.privacy,
        opportunity_id=event.opportunity_id,
        contact_id=event.contact_id,
        event_type=event.event_type,
        color=event.color
    )
    db.add(db_event)
    db.flush()  # Get the ID
    
    # Add attendees
    if event.attendee_ids:
        for attendee_user_id in event.attendee_ids:
            attendee = models.CalendarAttendee(
                id=uuid.uuid4(),
                event_id=db_event.id,
                user_id=attendee_user_id,
                state="needs_action"
            )
            db.add(attendee)
    
    # Add alarms
    if event.alarm_minutes:
        for minutes in event.alarm_minutes:
            alarm_name = f"{minutes} min before" if minutes < 60 else f"{minutes // 60} hour before"
            alarm = models.CalendarAlarm(
                id=uuid.uuid4(),
                event_id=db_event.id,
                name=alarm_name,
                type="email",  # Default to email as per user preference
                duration_minutes=minutes
            )
            db.add(alarm)
    
    db.commit()
    db.refresh(db_event)
    return db_event

def get_events(db: Session, tenant_id: UUID, start_date: datetime = None, end_date: datetime = None, user_id: UUID = None) -> List[models.CalendarEvent]:
    """Get events within a date range"""
    query = db.query(models.CalendarEvent).filter(models.CalendarEvent.tenant_id == tenant_id)
    
    if start_date:
        query = query.filter(models.CalendarEvent.start >= start_date)
    if end_date:
        query = query.filter(models.CalendarEvent.stop <= end_date)
    if user_id:
        query = query.filter(models.CalendarEvent.user_id == user_id)
    
    return query.order_by(models.CalendarEvent.start).all()

def get_event(db: Session, event_id: UUID) -> Optional[models.CalendarEvent]:
    """Get a single event by ID"""
    return db.query(models.CalendarEvent).filter(models.CalendarEvent.id == event_id).first()

def update_event(db: Session, event_id: UUID, event_update: schemas.CalendarEventUpdate) -> Optional[models.CalendarEvent]:
    """Update an existing event (e.g., after drag & drop)"""
    db_event = db.query(models.CalendarEvent).filter(models.CalendarEvent.id == event_id).first()
    if not db_event:
        return None
    
    update_data = event_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_event, field, value)
    
    db_event.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_event)
    return db_event

def delete_event(db: Session, event_id: UUID) -> bool:
    """Delete an event"""
    db_event = db.query(models.CalendarEvent).filter(models.CalendarEvent.id == event_id).first()
    if not db_event:
        return False
    db.delete(db_event)
    db.commit()
    return True

# ============ ATTENDEE CRUD ============
def add_attendee(db: Session, event_id: UUID, attendee: schemas.AttendeeCreate) -> models.CalendarAttendee:
    """Add an attendee to an event"""
    db_attendee = models.CalendarAttendee(
        id=uuid.uuid4(),
        event_id=event_id,
        user_id=attendee.user_id,
        contact_id=attendee.contact_id,
        email=attendee.email,
        name=attendee.name,
        state="needs_action"
    )
    db.add(db_attendee)
    db.commit()
    db.refresh(db_attendee)
    return db_attendee

def update_attendee_state(db: Session, attendee_id: UUID, state: str) -> Optional[models.CalendarAttendee]:
    """Update attendee response state"""
    db_attendee = db.query(models.CalendarAttendee).filter(models.CalendarAttendee.id == attendee_id).first()
    if not db_attendee:
        return None
    db_attendee.state = state
    db.commit()
    db.refresh(db_attendee)
    return db_attendee

def get_event_attendees(db: Session, event_id: UUID) -> List[models.CalendarAttendee]:
    """Get all attendees for an event"""
    return db.query(models.CalendarAttendee).filter(models.CalendarAttendee.event_id == event_id).all()

# ============ AVAILABILITY CHECK ============
def check_user_availability(db: Session, tenant_id: UUID, user_id: UUID, start: datetime, end: datetime) -> dict:
    """Check if user is available (no conflicting events or leaves)"""
    # Check for conflicting events
    conflicting_events = db.query(models.CalendarEvent).filter(
        and_(
            models.CalendarEvent.tenant_id == tenant_id,
            models.CalendarEvent.user_id == user_id,
            models.CalendarEvent.start < end,
            models.CalendarEvent.stop > start
        )
    ).all()
    
    # Check for approved leaves (HR integration)
    from modules.hr.models import HRLeave
    leaves = db.query(HRLeave).filter(
        and_(
            HRLeave.tenant_id == tenant_id,
            HRLeave.employee_id == user_id,  # Assuming user_id maps to employee
            HRLeave.state == "approved",
            HRLeave.date_from < end,
            HRLeave.date_to > start
        )
    ).all()
    
    is_available = len(conflicting_events) == 0 and len(leaves) == 0
    warnings = []
    
    if conflicting_events:
        warnings.append(f"User has {len(conflicting_events)} conflicting event(s)")
    if leaves:
        warnings.append("User is on leave during this time")
    
    return {
        "available": is_available,
        "warnings": warnings,
        "conflicting_events": len(conflicting_events),
        "on_leave": len(leaves) > 0
    }

# ============ AGGREGATION (HR, CRM, Projects) ============
def get_aggregated_events(db: Session, tenant_id: UUID, start_date: datetime, end_date: datetime, user_id: UUID = None) -> List[dict]:
    """Get all events from multiple sources for unified calendar view"""
    events = []
    
    # 1. Calendar Events (meetings)
    calendar_events = get_events(db, tenant_id, start_date, end_date, user_id)
    for evt in calendar_events:
        events.append({
            "id": f"event_{evt.id}",
            "title": evt.name,
            "start": evt.start.isoformat(),
            "end": evt.stop.isoformat(),
            "allday": evt.allday,
            "type": evt.event_type,
            "color": evt.color,
            "source": "calendar",
            "source_id": str(evt.id),
            "editable": True,
            "location": evt.location,
            "description": evt.description
        })
    
    # 2. HR Leaves (time off) - Grey blocks
    from modules.hr.models import HRLeave, Employee, HRLeaveType
    leaves_query = db.query(HRLeave, Employee, HRLeaveType).join(
        Employee, HRLeave.employee_id == Employee.id
    ).outerjoin(
        HRLeaveType, HRLeave.leave_type_id == HRLeaveType.id
    ).filter(
        and_(
            HRLeave.tenant_id == tenant_id,
            HRLeave.state == "approved",
            HRLeave.date_from < end_date,
            HRLeave.date_to > start_date
        )
    )
    
    if user_id:
        # Get employee for user
        employee = db.query(Employee).filter(Employee.user_id == user_id).first()
        if employee:
            leaves_query = leaves_query.filter(HRLeave.employee_id == employee.id)
    
    for leave, employee, leave_type in leaves_query.all():
        leave_name = leave_type.name if leave_type else "Leave"
        events.append({
            "id": f"leave_{leave.id}",
            "title": f"{employee.name} - {leave_name}",
            "start": leave.date_from.isoformat(),
            "end": leave.date_to.isoformat(),
            "allday": True,
            "type": "leave",
            "color": leave_type.color if leave_type else "#9CA3AF",  # Grey
            "source": "hr",
            "source_id": str(leave.id),
            "editable": False,
            "user_name": employee.name
        })
    
    # 3. Project Deadlines - All-day events
    from modules.projects.models import Task, Project
    deadlines_query = db.query(Task, Project).join(
        Project, Task.project_id == Project.id
    ).filter(
        and_(
            Task.tenant_id == tenant_id,
            Task.deadline != None,
            Task.deadline >= start_date,
            Task.deadline <= end_date
        )
    )
    
    if user_id:
        deadlines_query = deadlines_query.filter(Task.assigned_to == user_id)
    
    for task, project in deadlines_query.all():
        events.append({
            "id": f"deadline_{task.id}",
            "title": f"📅 {task.title}",
            "start": task.deadline.isoformat(),
            "end": task.deadline.isoformat(),
            "allday": True,
            "type": "deadline",
            "color": "#F59E0B",  # Amber for deadlines
            "source": "projects",
            "source_id": str(task.id),
            "editable": False,
            "project_name": project.name
        })
    
    return events

# ============ ALARM NOTIFICATIONS ============
def get_pending_alarms(db: Session) -> List[dict]:
    """Get alarms that need to be sent (for background job)"""
    now = datetime.utcnow()
    
    pending = []
    alarms = db.query(models.CalendarAlarm).filter(
        models.CalendarAlarm.is_sent == False
    ).all()
    
    for alarm in alarms:
        event = db.query(models.CalendarEvent).filter(
            models.CalendarEvent.id == alarm.event_id
        ).first()
        
        if event:
            alarm_time = event.start - timedelta(minutes=alarm.duration_minutes)
            if alarm_time <= now:
                pending.append({
                    "alarm_id": str(alarm.id),
                    "event_id": str(event.id),
                    "event_name": event.name,
                    "event_start": event.start.isoformat(),
                    "alarm_type": alarm.type,
                    "organizer_id": str(event.user_id)
                })
    
    return pending

def mark_alarm_sent(db: Session, alarm_id: UUID) -> bool:
    """Mark an alarm as sent"""
    alarm = db.query(models.CalendarAlarm).filter(models.CalendarAlarm.id == alarm_id).first()
    if alarm:
        alarm.is_sent = True
        db.commit()
        return True
    return False
