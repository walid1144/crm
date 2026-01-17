from database import SessionLocal
from modules.finance.accounting_models import AccountAccount
from sqlalchemy import text
from uuid import UUID

def cleanup():
    db = SessionLocal()
    tenant_id = UUID("5c0e354c-c157-4a0a-b1e5-f9d0e9edcd7c")
    
    try:
        # Find the account renamed in previous step
        # It was "Inventory (Old/Raw Materials)" and code "105001"
        target_acc = db.query(AccountAccount).filter(
            AccountAccount.tenant_id == tenant_id,
            AccountAccount.code == "105001"
        ).first()

        if not target_acc:
            print("Account 105001 not found. Already deleted?")
            return

        print(f"Deleting duplicate account: {target_acc.name} ({target_acc.code})")
        
        # Check if it still has transactions (it shouldn't after my last transfer)
        res = db.execute(text(f"SELECT COUNT(*) FROM account_move_line WHERE account_id = '{target_acc.id}'")).fetchone()
        counts = res[0]
        
        if counts > 0:
            # Check balance
            res_bal = db.execute(text(f"SELECT SUM(debit - credit) FROM account_move_line WHERE account_id = '{target_acc.id}'")).fetchone()
            balance = float(res_bal[0] or 0)
            if balance == 0:
                 print(f"Account has {counts} zero-balanced move lines. Deleting them first.")
                 db.execute(text(f"DELETE FROM account_move_line WHERE account_id = '{target_acc.id}'"))
            else:
                 print(f"CRITICAL: Account still has balance {balance}. Aborting delete.")
                 return

        # Delete the account
        db.delete(target_acc)
        db.commit()
        print("Successfully deleted the duplicate account.")

    except Exception as e:
        print(f"Cleanup FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    cleanup()
