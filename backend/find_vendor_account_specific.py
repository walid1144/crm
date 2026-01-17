"""
Find specific account for x3 vendor
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()
tenant_id = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()[0]

print(f"Tenant: {tenant_id}")

# Find contact ID
contact = db.execute(text("SELECT id, name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchone()
if contact:
    print(f"Contact: {contact[1]} ({contact[0]})")
    
    # Find account with this name
    acc = db.execute(text("SELECT id, code, name FROM account_account WHERE name = :name AND code LIKE '201%'"), {"name": contact[1]}).fetchone()
    if acc:
        print(f"Account: {acc[1]} | {acc[2]} | {acc[0]}")
    else:
        print("No specific account found for this vendor.")
else:
    print("Contact not found")

db.close()
