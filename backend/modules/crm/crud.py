from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from datetime import datetime
from .models import CRMContact, Note, CRMTask, CRMAppointment, CRMStage, CRMLead

def get_crm_contacts(db: Session, tenant_id, contact_type: str = None):
    query = db.query(CRMContact).filter(CRMContact.tenant_id == tenant_id)
    if contact_type:
        query = query.filter(CRMContact.contact_type == contact_type)
    return query.all()

def create_crm_contact(
    db: Session, 
    tenant_id, 
    name: str, 
    email: str, 
    status: str = "lead",
    phone: str = None,
    address: str = None,
    city: str = None,
    state: str = None,
    tags: str = None,
    contact_type: str = "customer",
    is_company: bool = False,
    parent_id = None,
    job_title: str = None,
    company_name: str = None
):
    # Auto-generate code if not provided
    # Format: CUST-0001 or VEND-0001
    prefix = "CUST" if contact_type == "customer" else "VEND"
    
    # Check sequences (naive count, better to use sequence table or max query)
    count = db.query(func.count(CRMContact.id)).filter(
        CRMContact.tenant_id == tenant_id, 
        CRMContact.contact_type == contact_type
    ).scalar() or 0
    
    new_code = f"{prefix}-{str(count + 1).zfill(4)}"
    
    db_contact = CRMContact(
        tenant_id=tenant_id, 
        code=new_code,
        name=name, 
        email=email, 
        status=status,
        phone=phone,
        address=address,
        city=city,
        state=state,
        tags=tags,
        contact_type=contact_type,
        is_company=is_company,
        parent_id=parent_id,
        job_title=job_title,
        company_name=company_name
    )
    db.add(db_contact)
    db.commit() # Commit to get contact ID
    db.refresh(db_contact)

    # Automatically create sub-account in Chart of Accounts
    from modules.finance.accounting_models import AccountAccount
    from modules.finance import accounting_crud as acc_crud
    
    # Configuration based on contact type
    config = {
        "customer": {"parent_code": "106", "type": "receivable"},
        "vendor": {"parent_code": "205", "type": "payable"}
    }
    
    if contact_type in config:
        try:
            cfg = config[contact_type]
            # 1. Find parent account
            parent_acc = db.query(AccountAccount).filter(
                AccountAccount.tenant_id == tenant_id,
                AccountAccount.code == cfg["parent_code"]
            ).first()
            
            # Self-healing: Seed COA if parent account doesn't exist
            if not parent_acc:
                print(f"Parent account {cfg['parent_code']} not found. Auto-seeding COA for tenant {tenant_id}...")
                acc_crud.seed_coa(db, tenant_id)
                parent_acc = db.query(AccountAccount).filter(
                    AccountAccount.tenant_id == tenant_id,
                    AccountAccount.code == cfg["parent_code"]
                ).first()
            
            if parent_acc:
                # 2. Find next available code
                prefix = cfg["parent_code"]
                existing_codes = db.query(AccountAccount.code).filter(
                    AccountAccount.tenant_id == tenant_id,
                    AccountAccount.code.like(f"{prefix}%"),
                    AccountAccount.code != prefix
                ).all()
                
                max_suffix = 0
                for (code,) in existing_codes:
                    if len(code) == 6 and code.startswith(prefix):
                        try:
                            suffix = int(code[3:])
                            if suffix > max_suffix:
                                max_suffix = suffix
                        except:
                            pass
                            
                next_suffix = max_suffix + 1
                new_account_code = f"{prefix}{str(next_suffix).zfill(3)}"
                
                # 3. Create the account
                new_account = AccountAccount(
                    tenant_id=tenant_id,
                    code=new_account_code,
                    name=name,
                    name_ar=name,
                    account_type=cfg["type"],
                    parent_id=parent_acc.id,
                    currency="EGP",
                    reconcile=True,
                    is_active=True
                )
                db.add(new_account)
                db.flush()
                
                # 4. Link back to contact
                if contact_type == "customer":
                    db_contact.receivable_account_id = new_account.id
                else:
                    db_contact.payable_account_id = new_account.id
                
                db.commit()
                db.refresh(db_contact)
                print(f"Created account {new_account_code} for {contact_type}: {name}")
            else:
                print(f"ERROR: Could not find/create parent account {cfg['parent_code']} for {contact_type}")
                
        except Exception as e:
            print(f"Error creating accounting account for {contact_type}: {e}")
            import traceback
            traceback.print_exc()
            # Don't rollback - contact was already created successfully

    return db_contact

def get_notes(db: Session, contact_id: str):
    return db.query(Note).filter(Note.contact_id == contact_id).order_by(Note.created_at.desc()).all()

def create_note(db: Session, tenant_id: str, contact_id: str, user_id: str, content: str):
    db_note = Note(tenant_id=tenant_id, contact_id=contact_id, user_id=user_id, content=content)
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

# ============ CRM Tasks ============
def get_tasks(db: Session, contact_id: str):
    return db.query(CRMTask).filter(CRMTask.contact_id == contact_id).order_by(CRMTask.created_at.desc()).all()

def get_task(db: Session, task_id: str):
    return db.query(CRMTask).filter(CRMTask.id == task_id).first()

def create_task(db: Session, tenant_id: str, contact_id: str, user_id: str, title: str, description: str = None, due_date=None, priority: str = "medium"):
    db_task = CRMTask(
        tenant_id=tenant_id,
        contact_id=contact_id,
        user_id=user_id,
        title=title,
        description=description,
        due_date=due_date,
        priority=priority
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: str, **updates):
    db_task = db.query(CRMTask).filter(CRMTask.id == task_id).first()
    if db_task:
        for key, value in updates.items():
            if value is not None:
                setattr(db_task, key, value)
        # If marking as completed, set completed_at
        if updates.get('is_completed') == True and db_task.completed_at is None:
            db_task.completed_at = datetime.utcnow()
            db_task.status = "completed"
        elif updates.get('is_completed') == False:
            db_task.completed_at = None
            if db_task.status == "completed":
                db_task.status = "pending"
        db.commit()
        db.refresh(db_task)
    return db_task

def delete_task(db: Session, task_id: str):
    db_task = db.query(CRMTask).filter(CRMTask.id == task_id).first()
    if db_task:
        db.delete(db_task)
        db.commit()
        return True
    return False

# ============ CRM Appointments ============
def get_appointments(db: Session, contact_id: str):
    return db.query(CRMAppointment).filter(CRMAppointment.contact_id == contact_id).order_by(CRMAppointment.start_time.desc()).all()

def get_appointment(db: Session, appointment_id: str):
    return db.query(CRMAppointment).filter(CRMAppointment.id == appointment_id).first()

def create_appointment(db: Session, tenant_id: str, contact_id: str, user_id: str, title: str, start_time, end_time, description: str = None, location: str = None):
    db_appointment = CRMAppointment(
        tenant_id=tenant_id,
        contact_id=contact_id,
        user_id=user_id,
        title=title,
        description=description,
        start_time=start_time,
        end_time=end_time,
        location=location
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

def update_appointment(db: Session, appointment_id: str, **updates):
    db_appointment = db.query(CRMAppointment).filter(CRMAppointment.id == appointment_id).first()
    if db_appointment:
        for key, value in updates.items():
            if value is not None:
                setattr(db_appointment, key, value)
        db.commit()
        db.refresh(db_appointment)
    return db_appointment

def delete_appointment(db: Session, appointment_id: str):
    db_appointment = db.query(CRMAppointment).filter(CRMAppointment.id == appointment_id).first()
    if db_appointment:
        db.delete(db_appointment)
        db.commit()
        return True
    return False

# ============ Activity Timeline ============
def get_activity_timeline(db: Session, contact_id: str, limit: int = 50):
    """Get a unified activity timeline for a contact (notes, tasks, appointments)"""
    notes = db.query(Note).filter(Note.contact_id == contact_id).all()
    tasks = db.query(CRMTask).filter(CRMTask.contact_id == contact_id).all()
    appointments = db.query(CRMAppointment).filter(CRMAppointment.contact_id == contact_id).all()
    
    activities = []
    
    for note in notes:
        activities.append({
            "id": note.id,
            "type": "note",
            "title": "Note added",
            "description": note.content[:100] + "..." if len(note.content) > 100 else note.content,
            "timestamp": note.created_at,
            "status": None
        })
    
    for task in tasks:
        activities.append({
            "id": task.id,
            "type": "task",
            "title": task.title,
            "description": task.description,
            "timestamp": task.created_at,
            "status": task.status
        })
    
    for apt in appointments:
        activities.append({
            "id": apt.id,
            "type": "appointment",
            "title": apt.title,
            "description": apt.description,
            "timestamp": apt.start_time,
            "status": apt.status
        })
    
    # Sort by timestamp descending
    activities.sort(key=lambda x: x["timestamp"], reverse=True)
    
    return activities[:limit]

# ============ CRM STAGES ============
def get_stages(db: Session, tenant_id: str):
    """Get all pipeline stages for tenant"""
    return db.query(CRMStage).filter(CRMStage.tenant_id == tenant_id).order_by(CRMStage.sequence).all()

def create_stage(db: Session, tenant_id: str, data):
    """Create new pipeline stage"""
    db_stage = CRMStage(tenant_id=tenant_id, **data.dict())
    db.add(db_stage)
    db.commit()
    db.refresh(db_stage)
    return db_stage

def update_stage(db: Session, stage_id: str, updates):
    """Update pipeline stage"""
    db_stage = db.query(CRMStage).filter(CRMStage.id == stage_id).first()
    if db_stage:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_stage, key, value)
        db.commit()
        db.refresh(db_stage)
    return db_stage

# ============ CRM LEADS/OPPORTUNITIES ============
def get_leads(db: Session, tenant_id: str, stage_id: str = None, user_id: str = None, partner_id: str = None):
    """Get leads/opportunities with optional filtering"""
    query = db.query(CRMLead).filter(CRMLead.tenant_id == tenant_id)
    if stage_id:
        query = query.filter(CRMLead.stage_id == stage_id)
    if user_id:
        query = query.filter(CRMLead.user_id == user_id)
    if partner_id:
        query = query.filter(CRMLead.partner_id == partner_id)
    return query.order_by(CRMLead.created_at.desc()).all()

def get_lead(db: Session, lead_id: str):
    """Get single lead by ID"""
    return db.query(CRMLead).filter(CRMLead.id == lead_id).first()

def create_lead(db: Session, tenant_id: str, data):
    """Create new lead/opportunity"""
    db_lead = CRMLead(tenant_id=tenant_id, **data.dict())
    db.add(db_lead)
    db.commit()
    db.refresh(db_lead)
    return db_lead

def update_lead(db: Session, lead_id: str, updates):
    """Update lead/opportunity"""
    db_lead = db.query(CRMLead).filter(CRMLead.id == lead_id).first()
    if db_lead:
        for key, value in updates.dict(exclude_unset=True).items():
            setattr(db_lead, key, value)
        db.commit()
        db.refresh(db_lead)
    return db_lead

def move_lead_to_stage(db: Session, lead_id: str, stage_id: str):
    """Move lead to different stage (drag-and-drop)"""
    db_lead = db.query(CRMLead).filter(CRMLead.id == lead_id).first()
    if db_lead:
        # Get stage probability and update lead
        stage = db.query(CRMStage).filter(CRMStage.id == stage_id).first()
        if stage:
            db_lead.stage_id = stage_id
            db_lead.probability = stage.probability  # Auto-update probability
            db.commit()
            db.refresh(db_lead)
    return db_lead

def delete_lead(db: Session, lead_id: str):
    """Delete lead/opportunity"""
    db_lead = db.query(CRMLead).filter(CRMLead.id == lead_id).first()
    if db_lead:
        db.delete(db_lead)
        db.commit()
        return True
    return False

# ============ CUSTOMER 360 VIEW ============
def get_contact_summary(db: Session, tenant_id: str, contact_id: str):
    """Get customer 360 view summary"""
    from modules.sales.models import SalesOrder
    from modules.projects.models import Project
    
    summary = {
        "total_sales": 0.0,
        "open_opportunities": 0,
        "total_opportunity_value": 0.0,
        "active_projects": 0,
        "open_tickets": 0,
        "unpaid_invoices": 0
    }
    
    # Total sales from confirmed orders
    try:
        total_sales = db.query(func.sum(SalesOrder.amount_total)).filter(
            SalesOrder.tenant_id == tenant_id,
            SalesOrder.customer_id == contact_id,
            SalesOrder.state == "sale"
        ).scalar()
        summary["total_sales"] = float(total_sales) if total_sales else 0.0
    except:
        pass
    
    # Open opportunities
    try:
        open_opps = db.query(CRMLead).filter(
            CRMLead.tenant_id == tenant_id,
            CRMLead.partner_id == contact_id,
            CRMLead.type == "opportunity"
        ).all()
        summary["open_opportunities"] = len(open_opps)
        summary["total_opportunity_value"] = sum(opp.expected_revenue for opp in open_opps)
    except:
        pass
    
    # Active projects
    try:
        active_projects = db.query(Project).filter(
            Project.tenant_id == tenant_id,
            Project.customer_id == contact_id,
            Project.status.in_(["in_progress", "planning"])
        ).count()
        summary["active_projects"] = active_projects
    except:
        pass
    
    return summary
