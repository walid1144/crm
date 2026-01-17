from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud, models

router = APIRouter(prefix="/calendar", tags=["Calendar"])

# ============ EVENT ENDPOINTS ============
@router.get("/events", response_model=List[schemas.CalendarEventResponse])
def list_events(
    start: Optional[datetime] = Query(None, description="Filter events starting from"),
    end: Optional[datetime] = Query(None, description="Filter events ending before"),
    my_events: bool = Query(False, description="Only show my events"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List calendar events with optional date range filter"""
    user_id = current_user.id if my_events else None
    return crud.get_events(db, current_user.tenant_id, start, end, user_id)

@router.get("/events/aggregated")
def get_aggregated_events(
    start: datetime = Query(..., description="Start date for events"),
    end: datetime = Query(..., description="End date for events"),
    my_calendar: bool = Query(True, description="Only show my events"),
    coworker_ids: Optional[str] = Query(None, description="Comma-separated user IDs to include"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get aggregated events from all sources (Calendar, HR Leaves, Project Deadlines)"""
    all_events = []
    
    # Get my events
    if my_calendar:
        events = crud.get_aggregated_events(db, current_user.tenant_id, start, end, current_user.id)
        all_events.extend(events)
    else:
        # Get all events (no user filter)
        events = crud.get_aggregated_events(db, current_user.tenant_id, start, end, None)
        all_events.extend(events)
    
    # Get coworker events if requested
    if coworker_ids:
        from uuid import UUID
        for uid in coworker_ids.split(","):
            try:
                coworker_id = UUID(uid.strip())
                coworker_events = crud.get_aggregated_events(db, current_user.tenant_id, start, end, coworker_id)
                # Add coworker tag
                for evt in coworker_events:
                    if evt not in all_events:
                        evt["is_coworker"] = True
                        all_events.append(evt)
            except:
                pass
    
    return all_events

@router.post("/events", response_model=schemas.CalendarEventResponse)
def create_event(
    event: schemas.CalendarEventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new calendar event"""
    return crud.create_event(db, current_user.tenant_id, current_user.id, event)

@router.get("/events/{event_id}", response_model=schemas.CalendarEventResponse)
def get_event(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a single event by ID"""
    from uuid import UUID
    event = crud.get_event(db, UUID(event_id))
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.tenant_id != current_user.tenant_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return event

@router.put("/events/{event_id}", response_model=schemas.CalendarEventResponse)
def update_event(
    event_id: str,
    event_update: schemas.CalendarEventUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an event (e.g., after drag & drop)"""
    from uuid import UUID
    
    # Verify ownership
    existing = crud.get_event(db, UUID(event_id))
    if not existing:
        raise HTTPException(status_code=404, detail="Event not found")
    if existing.tenant_id != current_user.tenant_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    updated = crud.update_event(db, UUID(event_id), event_update)
    
    # TODO: Send email update to attendees if time changed
    
    return updated

@router.delete("/events/{event_id}")
def delete_event(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete an event"""
    from uuid import UUID
    
    existing = crud.get_event(db, UUID(event_id))
    if not existing:
        raise HTTPException(status_code=404, detail="Event not found")
    if existing.tenant_id != current_user.tenant_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    crud.delete_event(db, UUID(event_id))
    return {"message": "Event deleted"}

# ============ AVAILABILITY ENDPOINTS ============
@router.get("/availability/{user_id}")
def check_availability(
    user_id: str,
    start: datetime = Query(...),
    end: datetime = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Check if a user is available (no conflicts or leaves)"""
    from uuid import UUID
    return crud.check_user_availability(db, current_user.tenant_id, UUID(user_id), start, end)

# ============ ATTENDEE ENDPOINTS ============
@router.get("/events/{event_id}/attendees", response_model=List[schemas.AttendeeResponse])
def list_attendees(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all attendees for an event"""
    from uuid import UUID
    return crud.get_event_attendees(db, UUID(event_id))

@router.post("/events/{event_id}/attendees", response_model=schemas.AttendeeResponse)
def add_attendee(
    event_id: str,
    attendee: schemas.AttendeeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add an attendee to an event"""
    from uuid import UUID
    
    # Check availability if adding internal user
    if attendee.user_id:
        event = crud.get_event(db, UUID(event_id))
        availability = crud.check_user_availability(
            db, current_user.tenant_id, attendee.user_id, event.start, event.stop
        )
        if not availability["available"]:
            raise HTTPException(
                status_code=400, 
                detail=f"User is not available: {', '.join(availability['warnings'])}"
            )
    
    return crud.add_attendee(db, UUID(event_id), attendee)

@router.put("/attendees/{attendee_id}/state", response_model=schemas.AttendeeResponse)
def update_attendee_state(
    attendee_id: str,
    state_update: schemas.AttendeeStateUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update attendee response (accept/decline/tentative)"""
    from uuid import UUID
    updated = crud.update_attendee_state(db, UUID(attendee_id), state_update.state)
    if not updated:
        raise HTTPException(status_code=404, detail="Attendee not found")
    return updated

# ============ QUICK CREATE ============
@router.post("/events/quick")
def quick_create_event(
    name: str,
    start: datetime,
    duration_minutes: int = 60,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Quick create an event with minimal info (click on time slot)"""
    event_data = schemas.CalendarEventCreate(
        name=name,
        start=start,
        stop=start + timedelta(minutes=duration_minutes),
        alarm_minutes=[15]  # Default 15 min reminder
    )
    return crud.create_event(db, current_user.tenant_id, current_user.id, event_data)

# ============ NOTIFICATIONS ============
@router.get("/alarms/pending")
def get_pending_alarms(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get pending alarms that need to be sent (for notification polling)"""
    return crud.get_pending_alarms(db)

@router.post("/alarms/{alarm_id}/sent")
def mark_alarm_sent(
    alarm_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark an alarm as sent after notification/email is delivered"""
    from uuid import UUID
    success = crud.mark_alarm_sent(db, UUID(alarm_id))
    if not success:
        raise HTTPException(status_code=404, detail="Alarm not found")
    return {"message": "Alarm marked as sent"}
