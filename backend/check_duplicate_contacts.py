"""
Check Duplicate Contacts
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    print("Searching for x3 vendor contacts...")
    contacts = db.execute(text("SELECT id, tenant_id, name, created_at FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchall()
    
    for c in contacts:
        print(f"ID: {c.id} | Tenant: {c.tenant_id} | Name: {c.name}")

except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
