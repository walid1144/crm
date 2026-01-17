from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from modules.crm.models import CRMContact
from . import schemas, crud
from .models import Invoice

router = APIRouter(tags=["Finance"])

@router.post("/invoices/", response_model=schemas.InvoiceResponse)
def create_invoice(invoice: schemas.InvoiceCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_invoice(db=db, tenant_id=current_user.tenant_id, invoice_data=invoice)

@router.get("/invoices/", response_model=List[schemas.InvoiceResponse])
def read_invoices(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_invoices(db=db, tenant_id=current_user.tenant_id)

@router.get("/transactions/", response_model=List[schemas.TransactionResponse])
def read_transactions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.get_erp_transactions(db=db, tenant_id=current_user.tenant_id)

@router.post("/transactions/")
def create_transaction(transaction: schemas.TransactionCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return crud.create_erp_transaction(db=db, tenant_id=current_user.tenant_id, amount=transaction.amount, type=transaction.type, description=transaction.description)

@router.post("/invoices/{invoice_id}/send-email")
def send_invoice_email(invoice_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Send invoice via email (logs to console for demo - no SMTP configured)"""
    invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id,
        Invoice.tenant_id == current_user.tenant_id
    ).first()
    
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    
    # Get contact email
    recipient_email = "unknown@example.com"
    contact_name = "Customer"
    if invoice.contact_id:
        contact = db.query(CRMContact).filter(CRMContact.id == invoice.contact_id).first()
        if contact:
            recipient_email = contact.email or "no-email@example.com"
            contact_name = contact.name
    
    # Build email content (log for demo)
    email_subject = f"Invoice #{str(invoice.id)[:8].upper()} from OmniBusiness"
    email_body = f"""
    Dear {contact_name},
    
    Please find your invoice details below:
    
    Invoice ID: {str(invoice.id)[:8].upper()}
    Amount: ${invoice.total_amount:.2f}
    Due Date: {invoice.due_date or 'N/A'}
    Status: {invoice.status}
    
    Thank you for your business!
    
    Best regards,
    OmniBusiness Team
    """
    
    # Log the email (in production, this would send via SMTP)
    print("=" * 50)
    print("📧 EMAIL INVOICE (Demo Mode)")
    print("=" * 50)
    print(f"TO: {recipient_email}")
    print(f"SUBJECT: {email_subject}")
    print(f"BODY:\n{email_body}")
    print("=" * 50)
    
    return {
        "success": True,
        "message": f"Invoice email logged for {recipient_email} (SMTP not configured - demo mode)",
        "recipient": recipient_email,
        "invoice_id": str(invoice.id)
    }
