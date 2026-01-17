from database import SessionLocal
from sqlalchemy import text
from modules.finance.accounting_models import AccountAccount

def cleanup():
    db = SessionLocal()
    try:
        # 1. Identify the tenant with the 22800 balance
        tid_q = text("SELECT a.tenant_id FROM account_account a JOIN account_move_line l ON a.id = l.account_id GROUP BY a.tenant_id, a.id HAVING SUM(l.debit - l.credit) = 22800")
        res_tid = db.execute(tid_q).fetchone()
        if not res_tid:
            print("Could not find tenant with 22800 balance.")
            return
            
        tid = res_tid[0]
        print(f"Tenant identified: {tid}")

        # 2. Find all accounts for this tenant that should be removed
        # These are accounts named 'Raw Materials', 'Inventory (Old...', or generic 'Inventory' with code '105'
        find_q = text("SELECT id, name, code FROM account_account WHERE tenant_id = :tid AND (name LIKE '%Materials%' OR name LIKE '%Inventory (Old%' OR (name = 'Inventory' AND code = '105'))")
        accs = db.execute(find_q, {'tid': tid}).fetchall()
        
        if not accs:
            print("No duplicate accounts found for this tenant.")
            return

        for r in accs:
            aid, name, code = r
            print(f"Targeting: {name} (Code: {code}, ID: {aid})")
            
            # Check balance one last time
            bal_q = text("SELECT SUM(debit - credit) FROM account_move_line WHERE account_id = :aid")
            balance = db.execute(bal_q, {'aid': aid}).scalar() or 0
            
            if float(balance) != 0:
                print(f"  SKIPPING: Account has non-zero balance {balance}")
                continue
                
            # Delete transactions (net zero)
            print("  Deleting transactions...")
            db.execute(text("DELETE FROM account_move_line WHERE account_id = :aid"), {'aid': aid})
            
            # Delete account
            print("  Deleting account...")
            db.execute(text("DELETE FROM account_account WHERE id = :aid"), {'aid': aid})
            
        db.commit()
        print("Cleanup completed successfully.")
        
    except Exception as e:
        print(f"Cleanup FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    cleanup()
