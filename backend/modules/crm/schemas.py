from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime

class ContactCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    tags: Optional[str] = None
    status: str = "lead"
    contact_type: str = "customer"  # customer or vendor
    # Contact Hierarchy
    is_company: bool = False
    parent_id: Optional[UUID] = None
    job_title: Optional[str] = None
    company_name: Optional[str] = None

class ContactResponse(BaseModel):
    id: UUID
    name: str
    email: str
    phone: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    tags: Optional[str]
    status: str
    contact_type: str
    # Contact Hierarchy
    is_company: Optional[bool]
    parent_id: Optional[UUID]
    job_title: Optional[str]
    company_name: Optional[str]
    created_at: Optional[datetime]
    
    class Config:
        orm_mode = True

class NoteCreate(BaseModel):
    content: str

class NoteResponse(BaseModel):
    id: UUID
    content: str
    user_id: UUID
    contact_id: UUID
    created_at: datetime

    class Config:
        orm_mode = True

# ============ CRM Tasks ============
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: str = "medium"  # low, medium, high

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    is_completed: Optional[bool] = None

class TaskResponse(BaseModel):
    id: UUID
    contact_id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    due_date: Optional[datetime]
    priority: str
    status: str
    is_completed: bool
    completed_at: Optional[datetime]
    created_at: datetime

    class Config:
        orm_mode = True

# ============ CRM Appointments ============
class AppointmentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    location: Optional[str] = None

class AppointmentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    location: Optional[str] = None
    status: Optional[str] = None

class AppointmentResponse(BaseModel):
    id: UUID
    contact_id: UUID
    user_id: UUID
    title: str
    description: Optional[str]
    start_time: datetime
    end_time: datetime
    location: Optional[str]
    status: str
    created_at: datetime

    class Config:
        orm_mode = True

# ============ Activity Timeline ============
class ActivityItem(BaseModel):
    id: UUID
    type: str  # note, task, appointment
    title: str
    description: Optional[str]
    timestamp: datetime
    status: Optional[str] = None

    class Config:
        orm_mode = True

# ============ CRM STAGES ============
class StageCreate(BaseModel):
    name: str
    sequence: int = 10
    fold: bool = False
    probability: int = 0
    is_won: bool = False

class StageResponse(BaseModel):
    id: UUID
    name: str
    sequence: int
    fold: bool
    probability: int
    is_won: bool
    created_at: datetime
    
    class Config:
        orm_mode = True

# ============ CRM LEADS/OPPORTUNITIES ============
class LeadCreate(BaseModel):
    name: str
    partner_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    stage_id: Optional[UUID] = None
    expected_revenue: float = 0.0
    probability: int = 0
    type: str = "opportunity"
    source: Optional[str] = None
    description: Optional[str] = None

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    partner_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    stage_id: Optional[UUID] = None
    expected_revenue: Optional[float] = None
    probability: Optional[int] = None
    type: Optional[str] = None
    next_activity_id: Optional[UUID] = None
    lost_reason: Optional[str] = None
    source: Optional[str] = None
    description: Optional[str] = None

class LeadResponse(BaseModel):
    id: UUID
    name: str
    partner_id: Optional[UUID]
    user_id: Optional[UUID]
    stage_id: Optional[UUID]
    expected_revenue: float
    probability: int
    type: str
    next_activity_id: Optional[UUID]
    lost_reason: Optional[str]
    source: Optional[str]
    description: Optional[str]
    created_at: datetime
    
    class Config:
        orm_mode = True

# ============ CUSTOMER 360 VIEW ============
class ContactSummary(BaseModel):
    """Customer 360 view summary"""
    total_sales: float = 0.0
    open_opportunities: int = 0
    total_opportunity_value: float = 0.0
    active_projects: int = 0
    open_tickets: int = 0
    unpaid_invoices: int = 0
