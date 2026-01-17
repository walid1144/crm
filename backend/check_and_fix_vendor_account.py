"""
Check and Fix Vendor Account Type
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    # 1. Check current type
    accounts = db.execute(text("SELECT id, code, name, account_type FROM account_account WHERE code LIKE '201%'")).fetchall()
    
    print(f"Found {len(accounts)} payable accounts:")
    for acc in accounts:
        print(f"  {acc.code} | {acc.name} | Type: {acc.account_type}")
        
        if acc.account_type != 'payable':
            print(f"    -> FIXING {acc.code} to 'payable'")
            db.execute(text("UPDATE account_account SET account_type = 'payable' WHERE id = :id"), {"id": acc.id})
    
    db.commit()
    print("Update complete.")

except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
