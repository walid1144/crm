"""
Check Duplicate Contacts V2 - Write to File
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

with open('contacts_result.txt', 'w', encoding='utf-8') as f:
    try:
        f.write("Searching for x3 vendor contacts...\n")
        contacts = db.execute(text("SELECT id, tenant_id, name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchall()
        
        f.write(f"Found {len(contacts)} contacts.\n")
        
        for c in contacts:
            count = db.execute(text("SELECT count(*) FROM account_move_line WHERE partner_id = :pid"), {"pid": str(c.id)}).scalar()
            f.write("-" * 20 + "\n")
            f.write(f"ID: {c.id}\n")
            f.write(f"Name: {c.name}\n")
            f.write(f"Tenant: {c.tenant_id}\n")
            f.write(f"Lines: {count}\n")
        
        f.write("-" * 20 + "\n")

    except Exception as e:
        f.write(f"Error: {e}\n")
    finally:
        db.close()
