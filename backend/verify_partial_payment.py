import sys
import os
from datetime import date
from uuid import uuid4

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from modules.finance.models import Invoice
from modules.finance import accounting_crud as crud
from modules.finance import accounting_schemas as schemas
from modules.crm.models import CRMContact
from modules.core.models import Tenant

def verify():
    db = SessionLocal()
    try:
        print("Starting Verification...")
        
        # 1. Setup Data
        # Get or create tenant
        tenant = db.query(Tenant).first()
        if not tenant:
            tenant = Tenant(name="Test Tenant", plan="basic")
            db.add(tenant)
            db.commit()
            db.refresh(tenant)
        tenant_id = tenant.id
        print(f"Using Tenant: {tenant_id}")
        
        # Get or create contact
        contact = db.query(CRMContact).filter(CRMContact.tenant_id == tenant_id).first()
        if not contact:
            contact = CRMContact(tenant_id=tenant_id, name="Test Client", email="test@test.com")
            db.add(contact)
            db.commit()
            db.refresh(contact)
        print(f"Using Contact: {contact.id}")

        # Ensure Journal exists
        journals = crud.get_journals(db, tenant_id, "bank")
        if not journals:
            # Seed journals
            crud.seed_journals(db, tenant_id) # Need to implement seed wrapper or just create one
            # Quick create
            journal = schemas.JournalCreate(name="Test Bank", code="VTEST", journal_type="bank")
            created_journal = crud.create_journal(db, tenant_id, journal)
            journal_id = created_journal.id
        else:
            journal_id = journals[0].id
        print(f"Using Journal: {journal_id}")

        # 2. Create Invoice
        invoice_total = 100.00
        invoice = Invoice(
            tenant_id=tenant_id,
            contact_id=contact.id,
            status="sent",
            total_amount=invoice_total,
            amount_residual=invoice_total, # Explicitly set for test
            due_date=date.today()
        )
        db.add(invoice)
        db.commit()
        db.refresh(invoice)
        print(f"Created Invoice {invoice.id} with Total: {invoice.total_amount}")

        # 3. Register Partial Payment ($40)
        print("\n--- Registering Partial Payment ($40) ---")
        payment_data = schemas.PaymentCreate(
            date=date.today(),
            amount=40.00,
            payment_type="inbound",
            partner_type="customer",
            partner_id=contact.id,
            payment_method="manual",
            journal_id=journal_id,
            invoice_id=invoice.id,
            memo="Partial Payment 1"
        )
        
        crud.create_payment(db, tenant_id, payment_data)
        
        # Refresh Invoice
        db.refresh(invoice)
        print(f"Invoice Status: {invoice.status}")
        print(f"Invoice Residual: {invoice.amount_residual}")
        
        assert invoice.status == "partial", f"Expected 'partial', got {invoice.status}"
        assert abs(float(invoice.amount_residual) - 60.00) < 0.01, f"Expected 60.00, got {invoice.amount_residual}"
        print("✅ Partial Payment Verified")

        # 4. Register Remaining Payment ($60)
        print("\n--- Registering Remaining Payment ($60) ---")
        payment_data_2 = schemas.PaymentCreate(
            date=date.today(),
            amount=60.00,
            payment_type="inbound",
            partner_type="customer",
            partner_id=contact.id,
            payment_method="manual",
            journal_id=journal_id,
            invoice_id=invoice.id,
            memo="Partial Payment 2 (Final)"
        )
        
        crud.create_payment(db, tenant_id, payment_data_2)
        
        # Refresh Invoice
        db.refresh(invoice)
        print(f"Invoice Status: {invoice.status}")
        print(f"Invoice Residual: {invoice.amount_residual}")
        
        assert invoice.status == "paid", f"Expected 'paid', got {invoice.status}"
        assert abs(float(invoice.amount_residual) - 0.00) < 0.01, f"Expected 0.00, got {invoice.amount_residual}"
        print("✅ Full Payment Verified")

    except Exception as e:
        print(f"❌ Verification Failed: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    verify()
