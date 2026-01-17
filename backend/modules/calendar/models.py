from sqlalchemy import Column, String, ForeignKey, Integer, TIMESTAMP, text, Boolean, Text, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database import Base
import uuid
import enum

# ============ ENUMS ============
class EventPrivacy(str, enum.Enum):
    public = "public"
    private = "private"
    confidential = "confidential"

class AttendeeState(str, enum.Enum):
    needs_action = "needs_action"
    accepted = "accepted"
    declined = "declined"
    tentative = "tentative"

class AlarmType(str, enum.Enum):
    email = "email"
    notification = "notification"

# ============ CALENDAR EVENT ============
class CalendarEvent(Base):
    """Main calendar event model - The Meeting"""
    __tablename__ = "calendar_events"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    
    # Basic Info
    name = Column(String, nullable=False)  # e.g., "Demo with Acme Corp"
    description = Column(Text, nullable=True)  # Meeting minutes/agenda
    
    # Time
    start = Column(DateTime, nullable=False)
    stop = Column(DateTime, nullable=False)
    allday = Column(Boolean, default=False)
    
    # Organizer
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))  # Organizer
    
    # Location
    location = Column(String, nullable=True)  # Physical location
    videocall_location = Column(String, nullable=True)  # URL for video call
    
    # Privacy
    privacy = Column(String, default="public")  # public, private, confidential
    
    # CRM Integration - Link to Opportunity
    opportunity_id = Column(UUID(as_uuid=True), ForeignKey("crm_lead.id"), nullable=True)
    
    # Contact Integration - Link to Contact
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)
    
    # Event Type (for filtering)
    event_type = Column(String, default="meeting")  # meeting, deadline, leave
    
    # Color for display
    color = Column(String, default="#3B82F6")  # Blue default
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    updated_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Relationships
    attendees = relationship("CalendarAttendee", back_populates="event", cascade="all, delete-orphan")
    alarms = relationship("CalendarAlarm", back_populates="event", cascade="all, delete-orphan")

# ============ CALENDAR ATTENDEE ============
class CalendarAttendee(Base):
    """Who is invited to the event"""
    __tablename__ = "calendar_attendees"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id = Column(UUID(as_uuid=True), ForeignKey("calendar_events.id", ondelete="CASCADE"))
    
    # Internal user (employee)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # External guest (contact) - Links to both Employees and Clients
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)
    
    # Guest email (for external guests without contact record)
    email = Column(String, nullable=True)
    name = Column(String, nullable=True)
    
    # Response state
    state = Column(String, default="needs_action")  # needs_action, accepted, declined, tentative
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Relationships
    event = relationship("CalendarEvent", back_populates="attendees")

# ============ CALENDAR ALARM ============
class CalendarAlarm(Base):
    """Reminders for events"""
    __tablename__ = "calendar_alarms"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_id = Column(UUID(as_uuid=True), ForeignKey("calendar_events.id", ondelete="CASCADE"))
    
    name = Column(String, nullable=False)  # e.g., "15 min before"
    type = Column(String, default="notification")  # email, notification
    duration_minutes = Column(Integer, default=15)  # Minutes before event
    
    # For email notifications
    is_sent = Column(Boolean, default=False)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
    
    # Relationships
    event = relationship("CalendarEvent", back_populates="alarms")
