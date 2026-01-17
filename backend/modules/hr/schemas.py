from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import datetime, date

# ============ DEPARTMENT ============
class DepartmentCreate(BaseModel):
    name: str
    parent_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    parent_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None

class DepartmentResponse(BaseModel):
    id: UUID
    name: str
    parent_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None

    class Config:
        orm_mode = True

# ============ JOB POSITION ============
class JobPositionCreate(BaseModel):
    title: str
    department_id: Optional[UUID] = None
    description: Optional[str] = None
    expected_employees: int = 1
    is_published: bool = False

class JobPositionResponse(BaseModel):
    id: UUID
    title: str
    department_id: Optional[UUID] = None
    description: Optional[str] = None
    expected_employees: int
    is_published: bool

    class Config:
        orm_mode = True

# ============ EMPLOYEE ============
class EmployeeCreate(BaseModel):
    name: str
    user_id: Optional[UUID] = None
    status: str = "active"
    image_url: Optional[str] = None
    # Work Info
    job_title: Optional[str] = None
    department_id: Optional[UUID] = None
    job_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None
    work_email: Optional[str] = None
    work_phone: Optional[str] = None
    work_location: Optional[str] = None
    work_schedule: str = "40h/week"
    # Private Info
    email: Optional[str] = None
    phone: Optional[str] = None
    nationality: Optional[str] = None
    passport_no: Optional[str] = None
    marital_status: Optional[str] = None
    emergency_contact: Optional[str] = None
    home_address: Optional[str] = None
    date_of_birth: Optional[date] = None
    # HR Settings
    badge_id: Optional[str] = None
    pin_code: Optional[str] = None

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    image_url: Optional[str] = None
    job_title: Optional[str] = None
    department_id: Optional[UUID] = None
    job_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None
    work_email: Optional[str] = None
    work_phone: Optional[str] = None
    work_location: Optional[str] = None
    work_schedule: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    nationality: Optional[str] = None
    passport_no: Optional[str] = None
    marital_status: Optional[str] = None
    emergency_contact: Optional[str] = None
    home_address: Optional[str] = None
    date_of_birth: Optional[date] = None
    badge_id: Optional[str] = None
    pin_code: Optional[str] = None

class EmployeeResponse(BaseModel):
    id: UUID
    name: str
    user_id: Optional[UUID] = None
    status: str
    image_url: Optional[str] = None
    job_title: Optional[str] = None
    department_id: Optional[UUID] = None
    job_id: Optional[UUID] = None
    manager_id: Optional[UUID] = None
    work_email: Optional[str] = None
    work_phone: Optional[str] = None
    work_location: Optional[str] = None
    work_schedule: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    nationality: Optional[str] = None
    created_at: datetime

    class Config:
        orm_mode = True

# ============ CONTRACT ============
class ContractCreate(BaseModel):
    employee_id: UUID
    structure_id: Optional[UUID] = None
    name: Optional[str] = None
    wage: float = 0
    state: str = "draft"
    date_start: Optional[date] = None
    date_end: Optional[date] = None

class ContractResponse(BaseModel):
    id: UUID
    employee_id: UUID
    structure_id: Optional[UUID] = None
    name: Optional[str] = None
    wage: float
    state: str
    date_start: Optional[date] = None
    date_end: Optional[date] = None
    created_at: datetime

    class Config:
        orm_mode = True

# ============ APPLICANT ============
class ApplicantCreate(BaseModel):
    job_id: Optional[UUID] = None
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    resume_url: Optional[str] = None
    cover_letter: Optional[str] = None
    stage: str = "initial"

class ApplicantUpdate(BaseModel):
    stage: Optional[str] = None
    employee_id: Optional[UUID] = None

class ApplicantResponse(BaseModel):
    id: UUID
    job_id: Optional[UUID] = None
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    resume_url: Optional[str] = None
    stage: str
    employee_id: Optional[UUID] = None
    created_at: datetime

    class Config:
        orm_mode = True

# ============ LEAVE TYPE ============
class LeaveTypeCreate(BaseModel):
    name: str
    validation_type: str = "manager"
    color: str = "#3B82F6"

class LeaveTypeResponse(BaseModel):
    id: UUID
    name: str
    validation_type: str
    color: str

    class Config:
        orm_mode = True

# ============ LEAVE ============
class LeaveCreate(BaseModel):
    employee_id: UUID
    leave_type_id: UUID
    date_from: datetime
    date_to: datetime
    days: float = 1
    reason: Optional[str] = None

class LeaveUpdate(BaseModel):
    state: Optional[str] = None

class LeaveResponse(BaseModel):
    id: UUID
    employee_id: UUID
    leave_type_id: UUID
    date_from: datetime
    date_to: datetime
    days: float
    reason: Optional[str] = None
    state: str
    created_at: datetime

    class Config:
        orm_mode = True

# ============ ATTENDANCE ============
class AttendanceCreate(BaseModel):
    employee_id: UUID
    check_in: datetime
    check_out: Optional[datetime] = None

class AttendanceUpdate(BaseModel):
    check_out: Optional[datetime] = None
    worked_hours: Optional[float] = None

class AttendanceResponse(BaseModel):
    id: UUID
    employee_id: UUID
    check_in: datetime
    check_out: Optional[datetime] = None
    worked_hours: float
    created_at: datetime

    class Config:
        orm_mode = True

# ============ SALARY RULE ============
class SalaryRuleCreate(BaseModel):
    name: str
    code: str
    sequence: int = 10
    condition: str = "True"
    computation: str
    category: str = "basic"

class SalaryRuleResponse(BaseModel):
    id: UUID
    name: str
    code: str
    sequence: int
    condition: str
    computation: str
    category: str

    class Config:
        orm_mode = True

# ============ SALARY STRUCTURE ============
class SalaryStructureCreate(BaseModel):
    name: str
    rule_ids: List[UUID] = []

class SalaryStructureResponse(BaseModel):
    id: UUID
    name: str

    class Config:
        orm_mode = True

# ============ PAYSLIP ============
class PayslipCreate(BaseModel):
    employee_id: UUID
    contract_id: Optional[UUID] = None
    date_from: date
    date_to: date

class PayslipResponse(BaseModel):
    id: UUID
    employee_id: UUID
    contract_id: Optional[UUID] = None
    name: Optional[str] = None
    date_from: date
    date_to: date
    state: str
    gross_amount: float
    deduction_amount: float
    net_amount: float
    created_at: datetime

    class Config:
        orm_mode = True

class PayslipLineResponse(BaseModel):
    id: UUID
    name: str
    code: Optional[str] = None
    amount: float
    category: str

    class Config:
        orm_mode = True

# ============ APPRAISAL ============
class AppraisalCreate(BaseModel):
    employee_id: UUID
    manager_id: Optional[UUID] = None
    date_close: Optional[date] = None
    state: str = "new"

class AppraisalUpdate(BaseModel):
    date_close: Optional[date] = None
    state: Optional[str] = None
    final_rating: Optional[str] = None
    summary_note: Optional[str] = None
    self_assessment: Optional[str] = None

class AppraisalResponse(BaseModel):
    id: UUID
    employee_id: UUID
    manager_id: Optional[UUID] = None
    date_close: Optional[date] = None
    state: str
    final_rating: Optional[str] = None
    summary_note: Optional[str] = None
    self_assessment: Optional[str] = None
    created_at: datetime

    class Config:
        orm_mode = True

# ============ APPRAISAL GOAL ============
class GoalCreate(BaseModel):
    employee_id: UUID
    manager_id: Optional[UUID] = None
    appraisal_id: Optional[UUID] = None
    name: str
    deadline: Optional[date] = None
    progress: int = 0
    description: Optional[str] = None

class GoalUpdate(BaseModel):
    name: Optional[str] = None
    deadline: Optional[date] = None
    progress: Optional[int] = None
    description: Optional[str] = None

class GoalResponse(BaseModel):
    id: UUID
    employee_id: UUID
    manager_id: Optional[UUID] = None
    appraisal_id: Optional[UUID] = None
    name: str
    deadline: Optional[date] = None
    progress: int
    description: Optional[str] = None
    created_at: datetime

    class Config:
        orm_mode = True
