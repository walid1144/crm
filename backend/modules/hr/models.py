from sqlalchemy import Column, String, ForeignKey, Integer, DECIMAL, TIMESTAMP, text, Boolean, Date, DateTime, Text, Float, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database import Base
import enum
import uuid

# ============ ENUMS ============
class EmployeeStatus(enum.Enum):
    active = "active"
    archived = "archived"

class ContractState(enum.Enum):
    draft = "draft"
    running = "running"
    expired = "expired"

class ApplicantStage(enum.Enum):
    initial = "initial"
    first_interview = "first_interview"
    second_interview = "second_interview"
    contract_proposal = "contract_proposal"
    hired = "hired"

class LeaveValidation(enum.Enum):
    none = "none"
    manager = "manager"
    manager_and_hr = "manager_and_hr"

class LeaveState(enum.Enum):
    to_approve = "to_approve"
    approved = "approved"
    refused = "refused"

class PayslipState(enum.Enum):
    draft = "draft"
    confirmed = "confirmed"

class AppraisalState(enum.Enum):
    new = "new"
    pending = "pending"
    done = "done"
    cancelled = "cancelled"

class AppraisalRating(enum.Enum):
    one_star = "1_star"
    two_star = "2_star"
    three_star = "3_star"
    four_star = "4_star"
    five_star = "5_star"

# ============ CORE HR ============
class Department(Base):
    __tablename__ = "departments"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    name = Column(String, nullable=False)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("departments.id"), nullable=True)  # Hierarchy
    manager_id = Column(UUID(as_uuid=True), ForeignKey("employees.id", use_alter=True, name="fk_dept_manager"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class JobPosition(Base):
    __tablename__ = "job_positions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    title = Column(String, nullable=False)
    department_id = Column(UUID(as_uuid=True), ForeignKey("departments.id"), nullable=True)
    description = Column(Text, nullable=True)
    expected_employees = Column(Integer, default=1)
    is_published = Column(Boolean, default=False)  # For recruitment
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class Employee(Base):
    __tablename__ = "employees"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)  # Link to system user
    
    # Basic Info
    name = Column(String, nullable=False)
    status = Column(String, default="active")  # active, archived
    image_url = Column(String, nullable=True)
    
    # Work Info
    job_title = Column(String, nullable=True)
    department_id = Column(UUID(as_uuid=True), ForeignKey("departments.id", use_alter=True, name="fk_emp_dept"), nullable=True)
    job_id = Column(UUID(as_uuid=True), ForeignKey("job_positions.id"), nullable=True)
    manager_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=True)
    work_email = Column(String, nullable=True)
    work_phone = Column(String, nullable=True)
    work_location = Column(String, nullable=True)
    work_schedule = Column(String, default="40h/week")
    
    # Private Info (Restricted)
    email = Column(String, nullable=True)  # Personal email
    phone = Column(String, nullable=True)  # Personal phone
    nationality = Column(String, nullable=True)
    passport_no = Column(String, nullable=True)
    marital_status = Column(String, nullable=True)
    emergency_contact = Column(String, nullable=True)
    home_address = Column(Text, nullable=True)
    date_of_birth = Column(Date, nullable=True)
    
    # HR Settings
    badge_id = Column(String, nullable=True)
    pin_code = Column(String, nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ CONTRACTS ============
class HRContract(Base):
    __tablename__ = "hr_contracts"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    structure_id = Column(UUID(as_uuid=True), ForeignKey("hr_salary_structures.id"), nullable=True)
    
    name = Column(String, nullable=True)  # Contract reference
    wage = Column(DECIMAL(12, 2), default=0)
    state = Column(String, default="draft")  # draft, running, expired
    date_start = Column(Date, nullable=True)
    date_end = Column(Date, nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ RECRUITMENT ============
class HRApplicant(Base):
    __tablename__ = "hr_applicants"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    job_id = Column(UUID(as_uuid=True), ForeignKey("job_positions.id"), nullable=True)
    
    name = Column(String, nullable=False)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    resume_url = Column(String, nullable=True)
    cover_letter = Column(Text, nullable=True)
    
    stage = Column(String, default="initial")  # initial, first_interview, second_interview, contract_proposal, hired
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=True)  # Set when hired
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ TIME OFF ============
class HRLeaveType(Base):
    __tablename__ = "hr_leave_types"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    
    name = Column(String, nullable=False)  # Paid Time Off, Sick Leave, Unpaid
    validation_type = Column(String, default="manager")  # none, manager, manager_and_hr
    color = Column(String, default="#3B82F6")  # For calendar
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRLeave(Base):
    __tablename__ = "hr_leaves"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    leave_type_id = Column(UUID(as_uuid=True), ForeignKey("hr_leave_types.id"), nullable=False)
    
    date_from = Column(DateTime, nullable=False)
    date_to = Column(DateTime, nullable=False)
    days = Column(Float, default=1)  # Number of days
    reason = Column(Text, nullable=True)
    
    state = Column(String, default="to_approve")  # to_approve, approved, refused
    approved_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRLeaveAllocation(Base):
    __tablename__ = "hr_leave_allocations"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    leave_type_id = Column(UUID(as_uuid=True), ForeignKey("hr_leave_types.id"), nullable=False)
    
    allocated_days = Column(Float, default=0)
    year = Column(Integer, nullable=False)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ ATTENDANCE ============
class HRAttendance(Base):
    __tablename__ = "hr_attendance"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    
    check_in = Column(DateTime, nullable=False)
    check_out = Column(DateTime, nullable=True)
    worked_hours = Column(Float, default=0)  # Computed
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ PAYROLL ============
class HRSalaryRule(Base):
    __tablename__ = "hr_salary_rules"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    
    name = Column(String, nullable=False)  # e.g., "Housing Allowance"
    code = Column(String, nullable=False)  # e.g., "HRA"
    sequence = Column(Integer, default=10)  # Order of computation
    
    condition = Column(String, default="True")  # Python expression
    computation = Column(String, nullable=False)  # e.g., "contract.wage * 0.40"
    
    category = Column(String, default="basic")  # basic, allowance, deduction, gross, net
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRSalaryStructure(Base):
    __tablename__ = "hr_salary_structures"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    
    name = Column(String, nullable=False)  # e.g., "Standard Structure"
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRStructureRule(Base):
    """Many-to-Many link between Structure and Rules"""
    __tablename__ = "hr_structure_rules"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    structure_id = Column(UUID(as_uuid=True), ForeignKey("hr_salary_structures.id"), nullable=False)
    rule_id = Column(UUID(as_uuid=True), ForeignKey("hr_salary_rules.id"), nullable=False)

class HRPayslip(Base):
    __tablename__ = "hr_payslips"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    contract_id = Column(UUID(as_uuid=True), ForeignKey("hr_contracts.id"), nullable=True)
    
    name = Column(String, nullable=True)  # e.g., "January 2025 - John Doe"
    date_from = Column(Date, nullable=False)
    date_to = Column(Date, nullable=False)
    
    state = Column(String, default="draft")  # draft, confirmed
    
    # Totals (computed)
    gross_amount = Column(DECIMAL(12, 2), default=0)
    deduction_amount = Column(DECIMAL(12, 2), default=0)
    net_amount = Column(DECIMAL(12, 2), default=0)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRPayslipLine(Base):
    __tablename__ = "hr_payslip_lines"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    payslip_id = Column(UUID(as_uuid=True), ForeignKey("hr_payslips.id"), nullable=False)
    rule_id = Column(UUID(as_uuid=True), ForeignKey("hr_salary_rules.id"), nullable=True)
    
    name = Column(String, nullable=False)
    code = Column(String, nullable=True)
    amount = Column(DECIMAL(12, 2), default=0)
    category = Column(String, default="basic")  # basic, allowance, deduction, gross, net

class HRWorkEntry(Base):
    """Work entries generated from attendance/leaves for payroll"""
    __tablename__ = "hr_work_entries"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    
    date = Column(Date, nullable=False)
    work_type = Column(String, default="attendance")  # attendance, leave, unpaid_leave
    hours = Column(Float, default=8)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

# ============ APPRAISALS & KPIs ============
class HRAppraisal(Base):
    """Performance appraisal/review for employees"""
    __tablename__ = "hr_appraisals"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    manager_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=True)
    
    date_close = Column(Date, nullable=True)  # Target completion date
    state = Column(String, default="new")  # new, pending, done, cancelled
    final_rating = Column(String, nullable=True)  # 1_star to 5_star
    summary_note = Column(Text, nullable=True)  # Manager's final assessment
    self_assessment = Column(Text, nullable=True)  # Employee's self-assessment
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))

class HRAppraisalGoal(Base):
    """KPI/Goal for employee performance tracking"""
    __tablename__ = "hr_appraisal_goals"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.id"))
    employee_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=False)
    manager_id = Column(UUID(as_uuid=True), ForeignKey("employees.id"), nullable=True)
    appraisal_id = Column(UUID(as_uuid=True), ForeignKey("hr_appraisals.id"), nullable=True)  # Optional link
    
    name = Column(String, nullable=False)  # e.g., "Close 50 Tickets"
    deadline = Column(Date, nullable=True)
    progress = Column(Integer, default=0)  # 0 to 100
    description = Column(Text, nullable=True)
    
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
