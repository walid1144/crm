"""
Verify Account Type for x3 vendor
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    # Get contact
    contact = db.execute(text("SELECT name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchone()
    if not contact:
        print("Contact not found")
        sys.exit(0)
    
    # Get account
    acc = db.execute(text("SELECT code, account_type FROM account_account WHERE name = :name"), {"name": contact[0]}).fetchone()
    if acc:
        print(f"Account: {acc[0]} Type: {acc[1]}")
    else:
        print("Account not found")
        
except Exception as e:
    print(e)
finally:
    db.close()
