from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

# ============ EVENT SCHEMAS ============
class CalendarEventCreate(BaseModel):
    name: str
    description: Optional[str] = None
    start: datetime
    stop: datetime
    allday: bool = False
    location: Optional[str] = None
    videocall_location: Optional[str] = None
    privacy: str = "public"
    opportunity_id: Optional[UUID] = None
    contact_id: Optional[UUID] = None
    event_type: str = "meeting"
    color: str = "#3B82F6"
    attendee_ids: Optional[List[UUID]] = []  # User IDs to invite
    alarm_minutes: Optional[List[int]] = []  # e.g., [15, 60] for 15min and 1hr before

class CalendarEventUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    start: Optional[datetime] = None
    stop: Optional[datetime] = None
    allday: Optional[bool] = None
    location: Optional[str] = None
    videocall_location: Optional[str] = None
    privacy: Optional[str] = None
    opportunity_id: Optional[UUID] = None
    contact_id: Optional[UUID] = None
    color: Optional[str] = None

class CalendarEventResponse(BaseModel):
    id: UUID
    tenant_id: UUID
    name: str
    description: Optional[str]
    start: datetime
    stop: datetime
    allday: bool
    user_id: Optional[UUID]
    location: Optional[str]
    videocall_location: Optional[str]
    privacy: str
    opportunity_id: Optional[UUID]
    contact_id: Optional[UUID]
    event_type: str
    color: str
    created_at: Optional[datetime]
    
    class Config:
        orm_mode = True

# ============ ATTENDEE SCHEMAS ============
class AttendeeCreate(BaseModel):
    user_id: Optional[UUID] = None
    contact_id: Optional[UUID] = None
    email: Optional[str] = None
    name: Optional[str] = None

class AttendeeResponse(BaseModel):
    id: UUID
    event_id: UUID
    user_id: Optional[UUID]
    contact_id: Optional[UUID]
    email: Optional[str]
    name: Optional[str]
    state: str
    
    class Config:
        orm_mode = True

class AttendeeStateUpdate(BaseModel):
    state: str  # needs_action, accepted, declined, tentative

# ============ ALARM SCHEMAS ============
class AlarmCreate(BaseModel):
    name: str = "Reminder"
    type: str = "notification"  # email, notification
    duration_minutes: int = 15

class AlarmResponse(BaseModel):
    id: UUID
    event_id: UUID
    name: str
    type: str
    duration_minutes: int
    is_sent: bool
    
    class Config:
        orm_mode = True

# ============ AGGREGATED EVENT (for unified view) ============
class AggregatedEvent(BaseModel):
    id: str  # Composite ID (e.g., "event_123" or "leave_456")
    title: str
    start: datetime
    end: datetime
    allday: bool
    type: str  # meeting, leave, deadline
    color: str
    source: str  # calendar, hr, projects
    source_id: Optional[UUID]  # Original record ID
    editable: bool = True
    
    # Optional details
    location: Optional[str] = None
    user_name: Optional[str] = None
    project_name: Optional[str] = None
