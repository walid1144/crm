from sqlalchemy import Column, String, ForeignKey, Text, TIMESTAMP, text, Boolean, Integer, Float
from sqlalchemy.dialects.postgresql import UUID
from database import Base
import enum

class ContactType(str, enum.Enum):
    customer = "customer"
    vendor = "vendor"

class LeadType(str, enum.Enum):
    lead = "lead"
    opportunity = "opportunity"

class ActivityType(str, enum.Enum):
    call = "call"
    email = "email"
    meeting = "meeting"
    todo = "todo"

class CRMContact(Base):
    __tablename__ = "crm_contacts"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    code = Column(String, nullable=True) # Auto-generated code (e.g. CUST-001)
    name = Column(String)
    email = Column(String)
    phone = Column(String, nullable=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True) # US State
    tags = Column(String, nullable=True) # Comma separated for simplicity in MVP
    status = Column(String, default="lead")
    contact_type = Column(String, default="customer")  # customer or vendor
    # Contact Hierarchy (PRD: Company/Individual)
    is_company = Column(Boolean, default=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)  # Link to parent company
    job_title = Column(String, nullable=True)
    company_name = Column(String, nullable=True)  # For individuals not linked via parent_id
    tax_id = Column(String(20), nullable=True)  # Egyptian Tax ID (Bitaka Darebeya) for E-Invoicing
    
    # Financial Linking
    receivable_account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)
    payable_account_id = Column(UUID(as_uuid=True), ForeignKey("account_account.id"), nullable=True)

    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class Note(Base):
    __tablename__ = "notes"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id", ondelete="CASCADE"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id")) # Who created the note
    content = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class CRMTask(Base):
    """Tasks linked to CRM contacts"""
    __tablename__ = "crm_tasks"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id", ondelete="CASCADE"))
    lead_id = Column(UUID(as_uuid=True), ForeignKey("crm_lead.id", ondelete="CASCADE"), nullable=True)  # Link to opportunity
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))  # Assigned to
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(TIMESTAMP, nullable=True)
    priority = Column(String, default="medium")  # low, medium, high
    status = Column(String, default="pending")  # pending, in_progress, completed
    activity_type = Column(String, default="todo")  # call, email, meeting, todo
    is_completed = Column(Boolean, default=False)
    completed_at = Column(TIMESTAMP, nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class CRMAppointment(Base):
    """Calendar appointments linked to CRM contacts"""
    __tablename__ = "crm_appointments"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    contact_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id", ondelete="CASCADE"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))  # Who scheduled it
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    start_time = Column(TIMESTAMP, nullable=False)
    end_time = Column(TIMESTAMP, nullable=False)
    location = Column(String, nullable=True)
    status = Column(String, default="scheduled")  # scheduled, completed, cancelled
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class CRMStage(Base):
    """Pipeline stages for opportunities (PRD: Kanban columns)"""
    __tablename__ = "crm_stage"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)  # New, Qualified, Proposition, Won, Lost
    sequence = Column(Integer, default=10)  # For ordering
    fold = Column(Boolean, default=False)  # Folded in Kanban view
    probability = Column(Integer, default=0)  # Default win probability (0-100)
    is_won = Column(Boolean, default=False)  # True for "Won" stage
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class CRMLead(Base):
    """Leads and Opportunities (PRD: Pipeline cards)"""
    __tablename__ = "crm_lead"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"))
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)  # e.g., "Website Redesign Deal"
    partner_id = Column(UUID(as_uuid=True), ForeignKey("crm_contacts.id"), nullable=True)  # Customer
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)  # Salesperson
    stage_id = Column(UUID(as_uuid=True), ForeignKey("crm_stage.id"), nullable=True)  # Current stage
    expected_revenue = Column(Float, default=0.0)  # PRD: Expected Revenue
    probability = Column(Integer, default=0)  # Win probability (0-100)
    type = Column(String, default="opportunity")  # lead or opportunity
    next_activity_id = Column(UUID(as_uuid=True), ForeignKey("crm_tasks.id"), nullable=True)  # Next action
    lost_reason = Column(String, nullable=True)  # PRD: Lost Reasons
    source = Column(String, nullable=True)  # email, web, manual
    description = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
