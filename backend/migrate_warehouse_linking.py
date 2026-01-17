from database import SessionLocal
import models
from modules.inventory.models import Warehouse
from modules.finance.accounting_models import AccountAccount
from modules.finance.accounting_crud import get_account_by_code, get_next_account_code
from sqlalchemy import text
from uuid import UUID

def migrate():
    db = SessionLocal()
    try:
        warehouses = db.query(Warehouse).all()
        print(f"Checking {len(warehouses)} warehouses...")
        
        for wh in warehouses:
            print(f"Warehouse: {wh.name} (ID: {wh.id})")
            
            # 1. Check parent 105
            parent_account = get_account_by_code(db, wh.tenant_id, "105")
            if not parent_account:
                print(f"  Creating parent 105 for tenant {wh.tenant_id}")
                parent_account = AccountAccount(
                    tenant_id=wh.tenant_id,
                    code="105",
                    name="Inventory",
                    name_ar="المخزون",
                    account_type="view"
                )
                db.add(parent_account)
                db.flush()
            
            # 2. Check current link
            if wh.account_id:
                acc = db.query(AccountAccount).filter(AccountAccount.id == wh.account_id).first()
                if acc:
                    print(f"  Already linked to {acc.code} ({acc.name})")
                    # Optionally update name if it doesn't match
                    expected_name = f"Inventory - {wh.name}"
                    if acc.name != expected_name:
                         print(f"  Updating account name to {expected_name}")
                         acc.name = expected_name
                    continue
                else:
                    print(f"  Linked AccountID {wh.account_id} NOT FOUND! Resetting.")
                    wh.account_id = None
            
            # 3. Create new account if missing
            next_code = get_next_account_code(db, wh.tenant_id, "105")
            print(f"  Creating new account {next_code} for {wh.name}")
            new_acc = AccountAccount(
                tenant_id=wh.tenant_id,
                code=next_code,
                name=f"Inventory - {wh.name}",
                name_ar=f"المخزون - {wh.name}",
                account_type="regular",
                parent_id=parent_account.id,
                currency="EGP",
                reconcile=False,
                is_active=True
            )
            db.add(new_acc)
            db.flush()
            wh.account_id = new_acc.id
            print(f"  Linked {wh.name} to {next_code}")
            
        db.commit()
        print("Migration complete!")
        
    except Exception as e:
        print(f"Migration FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    migrate()
