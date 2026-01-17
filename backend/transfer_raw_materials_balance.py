from database import SessionLocal
import models
from modules.finance import accounting_crud as acc_crud
from modules.finance import accounting_schemas as acc_schemas
from modules.inventory.models import Warehouse
from modules.finance.accounting_models import AccountAccount
from datetime import date
from uuid import UUID

def transfer_balance():
    db = SessionLocal()
    
    try:
        # 1. Find the account '105001' that has the 22,800 balance
        from sqlalchemy import text
        res_find = db.execute(text("""
            SELECT a.tenant_id, a.id, a.name 
            FROM account_account a 
            JOIN account_move_line l ON a.id = l.account_id 
            WHERE a.code = '105001' 
            GROUP BY a.tenant_id, a.id, a.name 
            HAVING SUM(l.debit - l.credit) = 22800
        """)).fetchone()
        
        if not res_find:
            print("Could not find account '105001' with balance 22,800. Please check the balance.")
            return
            
        tenant_id = res_find[0]
        source_acc_id = res_find[1]
        source_acc_name = res_find[2]
        
        print(f"Found account {source_acc_name} for tenant {tenant_id}")

        # 2. Get Source Account Object
        source_acc = db.query(AccountAccount).filter(AccountAccount.id == source_acc_id).first()
        balance = 22800.0

        # 3. Get Destination Account (First Warehouse)
        warehouse = db.query(Warehouse).filter(Warehouse.tenant_id == tenant_id).order_by(Warehouse.name).first()
        if not warehouse or not warehouse.account_id:
            print("No warehouse account found to transfer to.")
            return
            
        dest_acc = db.query(AccountAccount).filter(AccountAccount.id == warehouse.account_id).first()
        print(f"Destination: {dest_acc.name} ({dest_acc.code})")

        # 4. Create Journal Entry
        move_lines = [
            # Credit Source (decrease asset)
            acc_schemas.MoveLineCreate(
                account_id=source_acc.id,
                name=f"Reclassification of {source_acc.name} to {dest_acc.name}",
                debit=0.0,
                credit=balance
            ),
            # Debit Destination (increase asset)
            acc_schemas.MoveLineCreate(
                account_id=dest_acc.id,
                name=f"Reclassification of {source_acc.name} to {dest_acc.name}",
                debit=balance,
                credit=0.0
            )
        ]
        
        move_create = acc_schemas.MoveCreate(
            ref="RECLASS-INV",
            date=date.today(),
            move_type="entry",
            lines=move_lines
        )
        
        move = acc_crud.create_move(db, tenant_id, move_create)
        acc_crud.post_move(db, tenant_id, move.id)
        db.commit()
        print(f"Successfully transferred {balance} to {dest_acc.name}!")

        # 5. Rename old account to avoid confusion
        source_acc.name = "Inventory (Old/Raw Materials)"
        db.commit()
        print("Renamed source account.")

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Transfer FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    transfer_balance()
