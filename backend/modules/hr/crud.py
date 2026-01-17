from sqlalchemy.orm import Session
from datetime import datetime, date
import uuid
from decimal import Decimal
from .models import (
    Employee, Department, JobPosition, HRContract, HRApplicant, 
    HRLeaveType, HRLeave, HRLeaveAllocation, HRAttendance,
    HRSalaryRule, HRSalaryStructure, HRStructureRule, 
    HRPayslip, HRPayslipLine, HRWorkEntry,
    HRAppraisal, HRAppraisalGoal
)

# ============ EMPLOYEE ============
def get_employees(db: Session, tenant_id: str):
    return db.query(Employee).filter(Employee.tenant_id == tenant_id).order_by(Employee.name).all()

def get_employee(db: Session, tenant_id: str, employee_id: str):
    return db.query(Employee).filter(Employee.id == employee_id, Employee.tenant_id == tenant_id).first()

def create_employee(db: Session, tenant_id: str, data):
    db_emp = Employee(id=uuid.uuid4(), tenant_id=tenant_id, **data.dict())
    db.add(db_emp)
    db.commit()
    db.refresh(db_emp)
    return db_emp

def update_employee(db: Session, tenant_id: str, employee_id: str, updates):
    db_emp = db.query(Employee).filter(Employee.id == employee_id, Employee.tenant_id == tenant_id).first()
    if db_emp:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_emp, key, value)
        db.commit()
        db.refresh(db_emp)
    return db_emp

# ============ DEPARTMENT ============
def get_departments(db: Session, tenant_id: str):
    return db.query(Department).filter(Department.tenant_id == tenant_id).all()

def create_department(db: Session, tenant_id: str, data):
    db_dept = Department(id=uuid.uuid4(), tenant_id=tenant_id, **data.dict())
    db.add(db_dept)
    db.commit()
    db.refresh(db_dept)
    return db_dept

# ============ JOB POSITION ============
def get_job_positions(db: Session, tenant_id: str):
    return db.query(JobPosition).filter(JobPosition.tenant_id == tenant_id).all()

def create_job_position(db: Session, tenant_id: str, data):
    db_job = JobPosition(id=uuid.uuid4(), tenant_id=tenant_id, **data.dict())
    db.add(db_job)
    db.commit()
    db.refresh(db_job)
    return db_job

# ============ CONTRACT ============
def get_contracts(db: Session, tenant_id: str, employee_id: str = None):
    query = db.query(HRContract).filter(HRContract.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRContract.employee_id == employee_id)
    return query.all()

def create_contract(db: Session, tenant_id: str, data):
    db_obj = HRContract(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_contract_state(db: Session, contract_id: str, state: str):
    db_obj = db.query(HRContract).filter(HRContract.id == contract_id).first()
    if db_obj:
        db_obj.state = state
        db.commit()
        db.refresh(db_obj)
    return db_obj

# ============ APPLICANT ============
def get_applicants(db: Session, tenant_id: str, job_id: str = None):
    query = db.query(HRApplicant).filter(HRApplicant.tenant_id == tenant_id)
    if job_id:
        query = query.filter(HRApplicant.job_id == job_id)
    return query.order_by(HRApplicant.created_at.desc()).all()

def create_applicant(db: Session, tenant_id: str, data):
    db_obj = HRApplicant(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_applicant(db: Session, applicant_id: str, updates):
    db_obj = db.query(HRApplicant).filter(HRApplicant.id == applicant_id).first()
    if db_obj:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
    return db_obj

def convert_applicant_to_employee(db: Session, tenant_id: str, applicant_id: str):
    """Create employee from applicant data"""
    applicant = db.query(HRApplicant).filter(HRApplicant.id == applicant_id).first()
    if not applicant:
        return None
    
    # Get job info
    job = db.query(JobPosition).filter(JobPosition.id == applicant.job_id).first()
    
    employee = Employee(
        tenant_id=tenant_id,
        name=applicant.name,
        work_email=applicant.email,
        work_phone=applicant.phone,
        job_id=applicant.job_id,
        job_title=job.title if job else None,
        department_id=job.department_id if job else None,
        status="active"
    )
    db.add(employee)
    db.commit()
    db.refresh(employee)
    
    # Link applicant to employee
    applicant.employee_id = employee.id
    applicant.stage = "hired"
    db.commit()
    
    return employee

# ============ LEAVE TYPE ============
def get_leave_types(db: Session, tenant_id: str):
    return db.query(HRLeaveType).filter(HRLeaveType.tenant_id == tenant_id).all()

def create_leave_type(db: Session, tenant_id: str, data):
    db_obj = HRLeaveType(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

# ============ LEAVE ============
def get_leaves(db: Session, tenant_id: str, employee_id: str = None, state: str = None):
    query = db.query(HRLeave).filter(HRLeave.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRLeave.employee_id == employee_id)
    if state:
        query = query.filter(HRLeave.state == state)
    return query.order_by(HRLeave.date_from.desc()).all()

def create_leave(db: Session, tenant_id: str, data):
    db_obj = HRLeave(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_leave_state(db: Session, leave_id: str, state: str, approved_by: str = None):
    db_obj = db.query(HRLeave).filter(HRLeave.id == leave_id).first()
    if db_obj:
        db_obj.state = state
        if approved_by:
            db_obj.approved_by = approved_by
        db.commit()
        db.refresh(db_obj)
    return db_obj

# ============ ATTENDANCE ============
def get_attendances(db: Session, tenant_id: str, employee_id: str = None, date_from: date = None, date_to: date = None):
    query = db.query(HRAttendance).filter(HRAttendance.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRAttendance.employee_id == employee_id)
    if date_from:
        query = query.filter(HRAttendance.check_in >= datetime.combine(date_from, datetime.min.time()))
    if date_to:
        query = query.filter(HRAttendance.check_in <= datetime.combine(date_to, datetime.max.time()))
    return query.order_by(HRAttendance.check_in.desc()).all()

def check_in(db: Session, tenant_id: str, employee_id: str):
    """Clock in for employee"""
    attendance = HRAttendance(
        tenant_id=tenant_id,
        employee_id=employee_id,
        check_in=datetime.now()
    )
    db.add(attendance)
    db.commit()
    db.refresh(attendance)
    return attendance

def check_out(db: Session, attendance_id: str):
    """Clock out - calculate hours"""
    attendance = db.query(HRAttendance).filter(HRAttendance.id == attendance_id).first()
    if attendance and not attendance.check_out:
        attendance.check_out = datetime.now()
        # Calculate worked hours
        delta = attendance.check_out - attendance.check_in
        attendance.worked_hours = round(delta.total_seconds() / 3600, 2)
        db.commit()
        db.refresh(attendance)
    return attendance

def get_open_attendance(db: Session, tenant_id: str, employee_id: str):
    """Get attendance without check_out"""
    return db.query(HRAttendance).filter(
        HRAttendance.tenant_id == tenant_id,
        HRAttendance.employee_id == employee_id,
        HRAttendance.check_out == None
    ).first()

# ============ SALARY RULES ============
def get_salary_rules(db: Session, tenant_id: str):
    return db.query(HRSalaryRule).filter(HRSalaryRule.tenant_id == tenant_id).order_by(HRSalaryRule.sequence).all()

def create_salary_rule(db: Session, tenant_id: str, data):
    db_obj = HRSalaryRule(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

# ============ SALARY STRUCTURE ============
def get_salary_structures(db: Session, tenant_id: str):
    return db.query(HRSalaryStructure).filter(HRSalaryStructure.tenant_id == tenant_id).all()

def create_salary_structure(db: Session, tenant_id: str, data):
    db_obj = HRSalaryStructure(tenant_id=tenant_id, name=data.name)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    
    # Link rules
    for rule_id in data.rule_ids:
        link = HRStructureRule(structure_id=db_obj.id, rule_id=rule_id)
        db.add(link)
    db.commit()
    
    return db_obj

def get_structure_rules(db: Session, structure_id: str):
    """Get all rules for a salary structure"""
    links = db.query(HRStructureRule).filter(HRStructureRule.structure_id == structure_id).all()
    rule_ids = [l.rule_id for l in links]
    return db.query(HRSalaryRule).filter(HRSalaryRule.id.in_(rule_ids)).order_by(HRSalaryRule.sequence).all()

# ============ PAYSLIP ============
def get_payslips(db: Session, tenant_id: str, employee_id: str = None):
    query = db.query(HRPayslip).filter(HRPayslip.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRPayslip.employee_id == employee_id)
    return query.order_by(HRPayslip.date_from.desc()).all()

def create_payslip(db: Session, tenant_id: str, data):
    """Create payslip and compute salary lines using rule engine"""
    # Get employee and contract
    employee = db.query(Employee).filter(Employee.id == data.employee_id).first()
    contract = None
    if data.contract_id:
        contract = db.query(HRContract).filter(HRContract.id == data.contract_id).first()
    else:
        # Get active contract
        contract = db.query(HRContract).filter(
            HRContract.employee_id == data.employee_id,
            HRContract.state == "running"
        ).first()
    
    if not contract:
        return None
    
    # Create payslip
    payslip = HRPayslip(
        tenant_id=tenant_id,
        employee_id=data.employee_id,
        contract_id=contract.id,
        name=f"{data.date_from.strftime('%B %Y')} - {employee.name}",
        date_from=data.date_from,
        date_to=data.date_to,
        state="draft"
    )
    db.add(payslip)
    db.commit()
    db.refresh(payslip)
    
    # Get salary structure rules
    rules = []
    if contract.structure_id:
        rules = get_structure_rules(db, str(contract.structure_id))
    else:
        # Default: get all rules
        rules = get_salary_rules(db, tenant_id)
    
    # Execute rules (simplified rule engine)
    computed = {}
    gross = Decimal(0)
    deductions = Decimal(0)
    
    for rule in rules:
        try:
            # Build context for rule evaluation
            ctx = {
                'contract': contract,
                'wage': float(contract.wage),
                'basic': float(contract.wage),
                'computed': computed
            }
            
            # Evaluate condition
            if eval(rule.condition, {"__builtins__": {}}, ctx):
                # Compute amount
                amount = Decimal(str(eval(rule.computation, {"__builtins__": {}}, ctx)))
                computed[rule.code] = float(amount)
                
                # Create payslip line
                line = HRPayslipLine(
                    payslip_id=payslip.id,
                    rule_id=rule.id,
                    name=rule.name,
                    code=rule.code,
                    amount=amount,
                    category=rule.category
                )
                db.add(line)
                
                if rule.category in ['basic', 'allowance', 'gross']:
                    gross += amount
                elif rule.category == 'deduction':
                    deductions += amount
        except Exception as e:
            print(f"Error computing rule {rule.code}: {e}")
    
    # Update totals
    payslip.gross_amount = gross
    payslip.deduction_amount = deductions
    payslip.net_amount = gross - deductions
    db.commit()
    db.refresh(payslip)
    
    return payslip

def confirm_payslip(db: Session, payslip_id: str):
    payslip = db.query(HRPayslip).filter(HRPayslip.id == payslip_id).first()
    if payslip:
        payslip.state = "confirmed"
        db.commit()
        db.refresh(payslip)
    return payslip

def get_payslip_lines(db: Session, payslip_id: str):
    return db.query(HRPayslipLine).filter(HRPayslipLine.payslip_id == payslip_id).all()

# ============ LEAVE BALANCE ============
def get_leave_balance(db: Session, tenant_id: str, employee_id: str, leave_type_id: str, year: int):
    """Calculate remaining leave balance"""
    # Get allocation
    allocation = db.query(HRLeaveAllocation).filter(
        HRLeaveAllocation.tenant_id == tenant_id,
        HRLeaveAllocation.employee_id == employee_id,
        HRLeaveAllocation.leave_type_id == leave_type_id,
        HRLeaveAllocation.year == year
    ).first()
    
    allocated = allocation.allocated_days if allocation else 0
    
    # Get approved leaves for this type
    leaves = db.query(HRLeave).filter(
        HRLeave.tenant_id == tenant_id,
        HRLeave.employee_id == employee_id,
        HRLeave.leave_type_id == leave_type_id,
        HRLeave.state == "approved"
    ).all()
    
    used = sum(l.days for l in leaves)
    
    return {
        "allocated": allocated,
        "used": used,
        "remaining": allocated - used
    }

# ============ APPRAISALS ============
def get_appraisals(db: Session, tenant_id: str, employee_id: str = None, manager_id: str = None, state: str = None):
    """Get appraisals with optional filtering"""
    query = db.query(HRAppraisal).filter(HRAppraisal.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRAppraisal.employee_id == employee_id)
    if manager_id:
        query = query.filter(HRAppraisal.manager_id == manager_id)
    if state:
        query = query.filter(HRAppraisal.state == state)
    return query.order_by(HRAppraisal.created_at.desc()).all()

def get_appraisal(db: Session, appraisal_id: str):
    """Get single appraisal by ID"""
    return db.query(HRAppraisal).filter(HRAppraisal.id == appraisal_id).first()

def create_appraisal(db: Session, tenant_id: str, data):
    """Create new appraisal"""
    db_obj = HRAppraisal(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_appraisal(db: Session, appraisal_id: str, updates):
    """Update appraisal"""
    db_obj = db.query(HRAppraisal).filter(HRAppraisal.id == appraisal_id).first()
    if db_obj:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
    return db_obj

def delete_appraisal(db: Session, appraisal_id: str):
    """Delete appraisal"""
    db_obj = db.query(HRAppraisal).filter(HRAppraisal.id == appraisal_id).first()
    if db_obj:
        db.delete(db_obj)
        db.commit()
        return True
    return False

# ============ APPRAISAL GOALS ============
def get_goals(db: Session, tenant_id: str, employee_id: str = None, appraisal_id: str = None):
    """Get goals with optional filtering"""
    query = db.query(HRAppraisalGoal).filter(HRAppraisalGoal.tenant_id == tenant_id)
    if employee_id:
        query = query.filter(HRAppraisalGoal.employee_id == employee_id)
    if appraisal_id:
        query = query.filter(HRAppraisalGoal.appraisal_id == appraisal_id)
    return query.order_by(HRAppraisalGoal.deadline.desc()).all()

def get_goal(db: Session, goal_id: str):
    """Get single goal by ID"""
    return db.query(HRAppraisalGoal).filter(HRAppraisalGoal.id == goal_id).first()

def create_goal(db: Session, tenant_id: str, data):
    """Create new goal"""
    db_obj = HRAppraisalGoal(tenant_id=tenant_id, **data.dict())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

def update_goal(db: Session, goal_id: str, updates):
    """Update goal (including progress)"""
    db_obj = db.query(HRAppraisalGoal).filter(HRAppraisalGoal.id == goal_id).first()
    if db_obj:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_obj, key, value)
        db.commit()
        db.refresh(db_obj)
    return db_obj

def delete_goal(db: Session, goal_id: str):
    """Delete goal"""
    db_obj = db.query(HRAppraisalGoal).filter(HRAppraisalGoal.id == goal_id).first()
    if db_obj:
        db.delete(db_obj)
        db.commit()
        return True
    return False
