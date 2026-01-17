import sys
import traceback
from datetime import date
from uuid import uuid4
from database import SessionLocal
from modules.finance import crud, schemas
from modules.finance.accounting_models import AccountAccount, AccountMove
from modules.crm.models import CRMContact

def verify_inventory_accounting():
    db = SessionLocal()
    from modules.core.models import Tenant
    tenant = db.query(Tenant).first()
    if not tenant:
        print("❌ CRITICAL: No tenant found in DB.")
        return
    tenant_id = tenant.id
    print(f"Using Tenant ID: {tenant_id}")

    try:
        print("--- 1. Checking Account 601001 ---")
        acc_601 = db.query(AccountAccount).filter(AccountAccount.code == '601001').first()
        if acc_601:
            print(f"Found 601001: {acc_601.name}")
            if acc_601.name != "Cost of Goods Sold":
                print("Renaming to 'Cost of Goods Sold'...")
                acc_601.name = "Cost of Goods Sold"
                db.commit()
        else:
            print("Account 601001 not found. Logic uses 105001 (Inventory) by default now.")

        print("\n--- 2. Creating Vendor Bill (in_invoice) ---")
        # create dummy vendor if needed
        vendor = db.query(CRMContact).filter(CRMContact.contact_type == 'vendor').first()
        if not vendor:
            print("Creating test vendor...")
            vendor = CRMContact(tenant_id=tenant_id, name="Test Vendor", contact_type="vendor")
            db.add(vendor)
            db.commit()
            db.refresh(vendor)
        
        invoice_data = schemas.InvoiceCreate(
            contact_id=vendor.id,
            type="in_invoice",
            items=[
                schemas.InvoiceItemCreate(
                    description="Test Item",
                    quantity=10,
                    unit_price=100.0
                )
            ]
        )
        
        # Run the create logic
        print("Calling crud.create_invoice...")
        invoice = crud.create_invoice(db, tenant_id, invoice_data)
        print(f"Created Invoice/Bill ID: {invoice.id}")
        
        print("\n--- 3. Verifying Journal Entry ---")
        # Find the move
        move = db.query(AccountMove).filter(AccountMove.ref == f"BILL-{invoice.id}").first()
        if not move:
            print("❌ ERROR: No Journal Entry found for this bill!")
            return

        print(f"Found Move: {move.name} (Type: {move.move_type})")
        
        debit_line = None
        credit_line = None
        
        for line in move.lines:
            acc = line.account
            if line.debit > 0:
                debit_line = line
                print(f"🔹 DEBIT: {line.debit} | Account: {acc.code} - {acc.name}")
            if line.credit > 0:
                credit_line = line
                print(f"🔸 CREDIT: {line.credit} | Account: {acc.code} - {acc.name}")

        # Assertions
        if debit_line and (debit_line.account.code.startswith("105") or debit_line.account.code.startswith("101")): # Inventory
            print("✅ SUCCESS: Debited Inventory Account correctly.")
        else:
            print("❌ FAILURE: Did NOT debit Inventory account.")

        if credit_line and credit_line.account.code.startswith("205"): # Payables
            print("✅ SUCCESS: Credited Payable Account correctly.")
        else:
            print("❌ FAILURE: Did NOT credit Payable account.")

    except Exception as e:
        print("\n❌ CRITICAL ERROR DURING EXECUTION:")
        traceback.print_exc()
    
    finally:
        db.close()

if __name__ == "__main__":
    verify_inventory_accounting()
