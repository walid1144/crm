from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from . import schemas, crud

router = APIRouter(tags=["CRM"])

@router.get("/contacts/", response_model=List[schemas.ContactResponse])
def read_contacts(contact_type: str = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_crm_contacts(db=db, tenant_id=current_user.tenant_id, contact_type=contact_type)

@router.post("/contacts/", response_model=schemas.ContactResponse)
def create_contact(contact: schemas.ContactCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_crm_contact(
        db=db, 
        tenant_id=current_user.tenant_id, 
        name=contact.name, 
        email=contact.email, 
        phone=contact.phone,
        address=contact.address,
        city=contact.city,
        state=contact.state,
        tags=contact.tags,
        status=contact.status,
        contact_type=contact.contact_type,
        is_company=contact.is_company,
        parent_id=contact.parent_id,
        job_title=contact.job_title,
        company_name=contact.company_name
    )

# ============ Notes ============
@router.get("/contacts/{contact_id}/notes", response_model=List[schemas.NoteResponse])
def read_contact_notes(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_notes(db=db, contact_id=contact_id)

@router.post("/contacts/{contact_id}/notes", response_model=schemas.NoteResponse)
def create_note(contact_id: str, note: schemas.NoteCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_note(db=db, tenant_id=current_user.tenant_id, contact_id=contact_id, user_id=current_user.id, content=note.content)

# ============ Tasks ============
@router.get("/contacts/{contact_id}/tasks", response_model=List[schemas.TaskResponse])
def read_contact_tasks(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_tasks(db=db, contact_id=contact_id)

@router.post("/contacts/{contact_id}/tasks", response_model=schemas.TaskResponse)
def create_task(contact_id: str, task: schemas.TaskCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_task(
        db=db, 
        tenant_id=current_user.tenant_id, 
        contact_id=contact_id, 
        user_id=current_user.id,
        title=task.title,
        description=task.description,
        due_date=task.due_date,
        priority=task.priority
    )

@router.put("/contacts/{contact_id}/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(contact_id: str, task_id: str, task: schemas.TaskUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db_task = crud.get_task(db=db, task_id=task_id)
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    return crud.update_task(
        db=db,
        task_id=task_id,
        title=task.title,
        description=task.description,
        due_date=task.due_date,
        priority=task.priority,
        status=task.status,
        is_completed=task.is_completed
    )

@router.delete("/contacts/{contact_id}/tasks/{task_id}")
def delete_task(contact_id: str, task_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = crud.delete_task(db=db, task_id=task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

# ============ Appointments ============
@router.get("/contacts/{contact_id}/appointments", response_model=List[schemas.AppointmentResponse])
def read_contact_appointments(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_appointments(db=db, contact_id=contact_id)

@router.post("/contacts/{contact_id}/appointments", response_model=schemas.AppointmentResponse)
def create_appointment(contact_id: str, appointment: schemas.AppointmentCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_appointment(
        db=db, 
        tenant_id=current_user.tenant_id, 
        contact_id=contact_id, 
        user_id=current_user.id,
        title=appointment.title,
        description=appointment.description,
        start_time=appointment.start_time,
        end_time=appointment.end_time,
        location=appointment.location
    )

@router.put("/contacts/{contact_id}/appointments/{appointment_id}", response_model=schemas.AppointmentResponse)
def update_appointment(contact_id: str, appointment_id: str, appointment: schemas.AppointmentUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db_apt = crud.get_appointment(db=db, appointment_id=appointment_id)
    if not db_apt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return crud.update_appointment(
        db=db,
        appointment_id=appointment_id,
        title=appointment.title,
        description=appointment.description,
        start_time=appointment.start_time,
        end_time=appointment.end_time,
        location=appointment.location,
        status=appointment.status
    )

@router.delete("/contacts/{contact_id}/appointments/{appointment_id}")
def delete_appointment(contact_id: str, appointment_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    success = crud.delete_appointment(db=db, appointment_id=appointment_id)
    if not success:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment deleted successfully"}

# ============ Activity Timeline ============
@router.get("/contacts/{contact_id}/activity", response_model=List[schemas.ActivityItem])
def read_contact_activity(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_activity_timeline(db=db, contact_id=contact_id)

# ============ CRM STAGES (Pipeline) ============
@router.get("/stages/", response_model=List[schemas.StageResponse])
def read_stages(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get all pipeline stages"""
    return crud.get_stages(db=db, tenant_id=current_user.tenant_id)

@router.post("/stages/", response_model=schemas.StageResponse)
def create_stage(stage: schemas.StageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Create new pipeline stage"""
    return crud.create_stage(db=db, tenant_id=current_user.tenant_id, data=stage)

@router.put("/stages/{stage_id}", response_model=schemas.StageResponse)
def update_stage(stage_id: str, updates: schemas.StageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update pipeline stage"""
    result = crud.update_stage(db=db, stage_id=stage_id, updates=updates)
    if not result:
        raise HTTPException(status_code=404, detail="Stage not found")
    return result

# ============ CRM LEADS/OPPORTUNITIES ============
@router.get("/leads/", response_model=List[schemas.LeadResponse])
def read_leads(
    stage_id: str = None,
    user_id: str = None,
    partner_id: str = None,
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Get leads/opportunities with optional filtering"""
    return crud.get_leads(
        db=db, 
        tenant_id=current_user.tenant_id,
        stage_id=stage_id,
        user_id=user_id,
        partner_id=partner_id
    )

@router.get("/leads/{lead_id}", response_model=schemas.LeadResponse)
def read_lead(lead_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get single lead/opportunity"""
    lead = crud.get_lead(db=db, lead_id=lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead

@router.post("/leads/", response_model=schemas.LeadResponse)
def create_lead(lead: schemas.LeadCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Create new lead/opportunity"""
    return crud.create_lead(db=db, tenant_id=current_user.tenant_id, data=lead)

@router.put("/leads/{lead_id}", response_model=schemas.LeadResponse)
def update_lead(lead_id: str, updates: schemas.LeadUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Update lead/opportunity"""
    result = crud.update_lead(db=db, lead_id=lead_id, updates=updates)
    if not result:
        raise HTTPException(status_code=404, detail="Lead not found")
    return result

@router.put("/leads/{lead_id}/stage", response_model=schemas.LeadResponse)
def move_lead_stage(lead_id: str, stage_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Move lead to different stage (drag-and-drop)"""
    result = crud.move_lead_to_stage(db=db, lead_id=lead_id, stage_id=stage_id)
    if not result:
        raise HTTPException(status_code=404, detail="Lead not found")
    return result

@router.delete("/leads/{lead_id}")
def delete_lead(lead_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Delete lead/opportunity"""
    success = crud.delete_lead(db=db, lead_id=lead_id)
    if not success:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"message": "Lead deleted successfully"}

# ============ CUSTOMER 360 VIEW ============
@router.get("/contacts/{contact_id}/summary", response_model=schemas.ContactSummary)
def read_contact_summary(contact_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get customer 360 view summary (smart buttons data)"""
    return crud.get_contact_summary(db=db, tenant_id=current_user.tenant_id, contact_id=contact_id)
