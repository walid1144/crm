from database import SessionLocal
from modules.finance.accounting_models import AccountAccount
from sqlalchemy import text
from uuid import UUID

def final_cleanup():
    db = SessionLocal()
    # The ID I found in previous step (TID:5c0e3... | NAME:Inventory (Old/Raw Materials))
    # I will look for name containing "Old/Raw Materials" and balance 0
    
    try:
        target_acc = db.query(AccountAccount).filter(AccountAccount.name.like("%Old/Raw Materials%")).first()
        
        if not target_acc:
            print("Target account with 'Old/Raw Materials' not found.")
            return

        print(f"Found account: {target_acc.name} (Code: {target_acc.code}, ID: {target_acc.id})")

        # Double check balance
        res_bal = db.execute(text(f"SELECT SUM(debit - credit) FROM account_move_line WHERE account_id = '{target_acc.id}'")).fetchone()
        balance = float(res_bal[0] or 0)
        
        if balance != 0:
            print(f"CRITICAL: Account still has balance {balance}. Not deleting.")
            return

        # Delete related move lines (which should be net zero)
        print("Deleting zero-balanced move lines...")
        db.execute(text(f"DELETE FROM account_move_line WHERE account_id = '{target_acc.id}'"))
        
        # Delete the account
        print("Deleting account...")
        db.delete(target_acc)
        db.commit()
        print("Successfully deleted the duplicate account.")

    except Exception as e:
        print(f"Cleanup FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    final_cleanup()
