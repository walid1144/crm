from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud

router = APIRouter(tags=["HR"])

# ============ EMPLOYEES ============
@router.get("/hr/employees", response_model=List[schemas.EmployeeResponse])
def read_employees(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_employees(db=db, tenant_id=current_user.tenant_id)

@router.get("/hr/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def read_employee(employee_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    emp = crud.get_employee(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    return emp

@router.post("/hr/employees", response_model=schemas.EmployeeResponse)
def create_employee(employee: schemas.EmployeeCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return crud.create_employee(db=db, tenant_id=current_user.tenant_id, data=employee)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/hr/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def update_employee(employee_id: str, employee: schemas.EmployeeUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_employee(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id, updates=employee)

# ============ DEPARTMENTS ============
@router.get("/hr/departments", response_model=List[schemas.DepartmentResponse])
def read_departments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_departments(db=db, tenant_id=current_user.tenant_id)

@router.post("/hr/departments", response_model=schemas.DepartmentResponse)
def create_department(department: schemas.DepartmentCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return crud.create_department(db=db, tenant_id=current_user.tenant_id, data=department)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ============ JOB POSITIONS ============
@router.get("/hr/jobs", response_model=List[schemas.JobPositionResponse])
def read_jobs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_job_positions(db=db, tenant_id=current_user.tenant_id)

@router.post("/hr/jobs", response_model=schemas.JobPositionResponse)
def create_job(job: schemas.JobPositionCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return crud.create_job_position(db=db, tenant_id=current_user.tenant_id, data=job)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

# ============ CONTRACTS ============
@router.get("/hr/contracts", response_model=List[schemas.ContractResponse])
def read_contracts(
    employee_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_contracts(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)

@router.post("/hr/contracts", response_model=schemas.ContractResponse)
def create_contract(contract: schemas.ContractCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_contract(db=db, tenant_id=current_user.tenant_id, data=contract)

@router.put("/hr/contracts/{contract_id}/state")
def update_contract_state(contract_id: str, state: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_contract_state(db=db, contract_id=contract_id, state=state)

# ============ APPLICANTS (Recruitment) ============
@router.get("/hr/applicants", response_model=List[schemas.ApplicantResponse])
def read_applicants(
    job_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_applicants(db=db, tenant_id=current_user.tenant_id, job_id=job_id)

@router.post("/hr/applicants", response_model=schemas.ApplicantResponse)
def create_applicant(applicant: schemas.ApplicantCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_applicant(db=db, tenant_id=current_user.tenant_id, data=applicant)

@router.put("/hr/applicants/{applicant_id}", response_model=schemas.ApplicantResponse)
def update_applicant(applicant_id: str, updates: schemas.ApplicantUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_applicant(db=db, applicant_id=applicant_id, updates=updates)

@router.post("/hr/applicants/{applicant_id}/hire", response_model=schemas.EmployeeResponse)
def hire_applicant(applicant_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Convert applicant to employee"""
    employee = crud.convert_applicant_to_employee(db=db, tenant_id=current_user.tenant_id, applicant_id=applicant_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Applicant not found")
    return employee

# ============ LEAVE TYPES ============
@router.get("/hr/leave-types", response_model=List[schemas.LeaveTypeResponse])
def read_leave_types(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_leave_types(db=db, tenant_id=current_user.tenant_id)

@router.post("/hr/leave-types", response_model=schemas.LeaveTypeResponse)
def create_leave_type(leave_type: schemas.LeaveTypeCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_leave_type(db=db, tenant_id=current_user.tenant_id, data=leave_type)

# ============ LEAVES ============
@router.get("/hr/leaves", response_model=List[schemas.LeaveResponse])
def read_leaves(
    employee_id: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_leaves(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id, state=state)

@router.post("/hr/leaves", response_model=schemas.LeaveResponse)
def request_leave(leave: schemas.LeaveCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_leave(db=db, tenant_id=current_user.tenant_id, data=leave)

@router.put("/hr/leaves/{leave_id}/approve")
def approve_leave(leave_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_leave_state(db=db, leave_id=leave_id, state="approved", approved_by=str(current_user.id))

@router.put("/hr/leaves/{leave_id}/refuse")
def refuse_leave(leave_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.update_leave_state(db=db, leave_id=leave_id, state="refused")

# ============ ATTENDANCE ============
@router.get("/hr/attendance", response_model=List[schemas.AttendanceResponse])
def read_attendance(
    employee_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_attendances(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)

@router.post("/hr/attendance/check-in/{employee_id}", response_model=schemas.AttendanceResponse)
def clock_in(employee_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Clock in for employee"""
    # Check if already clocked in
    open_attendance = crud.get_open_attendance(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)
    if open_attendance:
        raise HTTPException(status_code=400, detail="Already clocked in. Please check out first.")
    return crud.check_in(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)

@router.post("/hr/attendance/check-out/{attendance_id}", response_model=schemas.AttendanceResponse)
def clock_out(attendance_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Clock out and calculate hours"""
    return crud.check_out(db=db, attendance_id=attendance_id)

@router.get("/hr/attendance/status/{employee_id}")
def get_attendance_status(employee_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get current attendance status for an employee"""
    open_attendance = crud.get_open_attendance(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)
    return {
        "is_clocked_in": open_attendance is not None,
        "attendance_id": str(open_attendance.id) if open_attendance else None,
        "check_in_time": open_attendance.check_in if open_attendance else None
    }

# ============ SALARY RULES ============
@router.get("/hr/salary-rules", response_model=List[schemas.SalaryRuleResponse])
def read_salary_rules(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_salary_rules(db=db, tenant_id=current_user.tenant_id)

@router.post("/hr/salary-rules", response_model=schemas.SalaryRuleResponse)
def create_salary_rule(rule: schemas.SalaryRuleCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_salary_rule(db=db, tenant_id=current_user.tenant_id, data=rule)

# ============ SALARY STRUCTURES ============
@router.get("/hr/salary-structures", response_model=List[schemas.SalaryStructureResponse])
def read_salary_structures(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_salary_structures(db=db, tenant_id=current_user.tenant_id)

@router.post("/hr/salary-structures", response_model=schemas.SalaryStructureResponse)
def create_salary_structure(structure: schemas.SalaryStructureCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_salary_structure(db=db, tenant_id=current_user.tenant_id, data=structure)

# ============ PAYSLIPS ============
@router.get("/hr/payslips", response_model=List[schemas.PayslipResponse])
def read_payslips(
    employee_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_payslips(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)

@router.post("/hr/payslips", response_model=schemas.PayslipResponse)
def generate_payslip(payslip: schemas.PayslipCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Generate payslip using rule engine"""
    result = crud.create_payslip(db=db, tenant_id=current_user.tenant_id, data=payslip)
    if not result:
        raise HTTPException(status_code=400, detail="No active contract found for employee")
    return result

@router.get("/hr/payslips/{payslip_id}/lines", response_model=List[schemas.PayslipLineResponse])
def read_payslip_lines(payslip_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_payslip_lines(db=db, payslip_id=payslip_id)

@router.post("/hr/payslips/{payslip_id}/confirm")
def confirm_payslip(payslip_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.confirm_payslip(db=db, payslip_id=payslip_id)

# ============ LEAVE BALANCE ============
@router.get("/hr/leave-balance/{employee_id}")
def get_leave_balance(
    employee_id: str, 
    leave_type_id: str,
    year: int = 2025,
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return crud.get_leave_balance(
        db=db, 
        tenant_id=current_user.tenant_id, 
        employee_id=employee_id, 
        leave_type_id=leave_type_id,
        year=year
    )

# ============ APPRAISALS ============
@router.get("/hr/appraisals", response_model=List[schemas.AppraisalResponse])
def read_appraisals(
    employee_id: Optional[str] = Query(None),
    manager_id: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get appraisals with optional filtering"""
    return crud.get_appraisals(
        db=db, 
        tenant_id=current_user.tenant_id, 
        employee_id=employee_id,
        manager_id=manager_id,
        state=state
    )

@router.get("/hr/appraisals/{appraisal_id}", response_model=schemas.AppraisalResponse)
def read_appraisal(appraisal_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get single appraisal by ID"""
    appraisal = crud.get_appraisal(db=db, appraisal_id=appraisal_id)
    if not appraisal:
        raise HTTPException(status_code=404, detail="Appraisal not found")
    return appraisal

@router.post("/hr/appraisals", response_model=schemas.AppraisalResponse)
def create_appraisal(appraisal: schemas.AppraisalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Create new appraisal"""
    return crud.create_appraisal(db=db, tenant_id=current_user.tenant_id, data=appraisal)

@router.put("/hr/appraisals/{appraisal_id}", response_model=schemas.AppraisalResponse)
def update_appraisal(appraisal_id: str, updates: schemas.AppraisalUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update appraisal"""
    result = crud.update_appraisal(db=db, appraisal_id=appraisal_id, updates=updates)
    if not result:
        raise HTTPException(status_code=404, detail="Appraisal not found")
    return result

@router.delete("/hr/appraisals/{appraisal_id}")
def delete_appraisal(appraisal_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Delete appraisal"""
    success = crud.delete_appraisal(db=db, appraisal_id=appraisal_id)
    if not success:
        raise HTTPException(status_code=404, detail="Appraisal not found")
    return {"message": "Appraisal deleted successfully"}

@router.get("/hr/employees/{employee_id}/appraisals", response_model=List[schemas.AppraisalResponse])
def read_employee_appraisals(employee_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get appraisal history for an employee"""
    return crud.get_appraisals(db=db, tenant_id=current_user.tenant_id, employee_id=employee_id)

# ============ APPRAISAL GOALS ============
@router.get("/hr/goals", response_model=List[schemas.GoalResponse])
def read_goals(
    employee_id: Optional[str] = Query(None),
    appraisal_id: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get goals with optional filtering"""
    return crud.get_goals(
        db=db, 
        tenant_id=current_user.tenant_id, 
        employee_id=employee_id,
        appraisal_id=appraisal_id
    )

@router.get("/hr/goals/{goal_id}", response_model=schemas.GoalResponse)
def read_goal(goal_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get single goal by ID"""
    goal = crud.get_goal(db=db, goal_id=goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal

@router.post("/hr/goals", response_model=schemas.GoalResponse)
def create_goal(goal: schemas.GoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Create new goal"""
    return crud.create_goal(db=db, tenant_id=current_user.tenant_id, data=goal)

@router.put("/hr/goals/{goal_id}", response_model=schemas.GoalResponse)
def update_goal(goal_id: str, updates: schemas.GoalUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update goal (including progress)"""
    result = crud.update_goal(db=db, goal_id=goal_id, updates=updates)
    if not result:
        raise HTTPException(status_code=404, detail="Goal not found")
    return result

@router.delete("/hr/goals/{goal_id}")
def delete_goal(goal_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Delete goal"""
    success = crud.delete_goal(db=db, goal_id=goal_id)
    if not success:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal deleted successfully"}
