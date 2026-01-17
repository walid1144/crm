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

def reproduce_error():
    db = SessionLocal()
    try:
        print("Starting Reproduction Script...")
        
        # 1. Setup Data
        tenant = db.query(Tenant).first()
        if not tenant:
            print("No tenant found")
            return
        tenant_id = tenant.id
        
        contact = db.query(CRMContact).filter(CRMContact.tenant_id == tenant_id).first()
        if not contact:
            contact = CRMContact(tenant_id=tenant_id, name="Test Client", email="test@test.com")
            db.add(contact)
            db.commit()
            db.refresh(contact)

        # Ensure Journal exists
        journals = crud.get_journals(db, tenant_id, "bank")
        if not journals:
            # Seed journals or fail
            print("No bank journal found. attempting to seed.")
            crud.seed_journals(db, tenant_id)
            journals = crud.get_journals(db, tenant_id, "bank")
        
        if not journals:
             print("Still no journals.")
             return

        journal_id = journals[0].id
        print(f"Using Journal: {journal_id}")

        # 2. Create DRAFT Invoice
        invoice_total = 100.00
        invoice = Invoice(
            tenant_id=tenant_id,
            contact_id=contact.id,
            status="draft", # INTENTIONALLY DRAFT
            total_amount=invoice_total,
            amount_residual=None, # Simulate Legacy Invoice
            due_date=date.today()
        )
        db.add(invoice)
        db.commit()
        db.refresh(invoice)
        print(f"Created DRAFT Invoice {invoice.id}")

        # 3. Attempt Payment
        print("\n--- Attempting Payment on DRAFT Invoice ---")
        payment_data = schemas.PaymentCreate(
            date=date.today(),
            amount=30.00,
            payment_type="inbound",
            partner_type="customer",
            partner_id=contact.id,
            payment_method="manual",
            journal_id=journal_id,
            invoice_id=invoice.id,
            memo="Test Payment on Draft"
        )
        
        try:
             crud.create_payment(db, tenant_id, payment_data)
             print("✅ Payment Succeeded unexpectedly.")
        except ValueError as e:
             print(f"❌ Payment Failed as expected (ValueError): {e}")
        except Exception as e:
             print(f"❌ Payment Failed with unexpected error: {e}")

    except Exception as e:
        print(f"Global Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    reproduce_error()
