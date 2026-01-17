"""
Debug Consistency V2 - Deep Dive
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

with open('consistency_v2.txt', 'w', encoding='utf-8') as f:
    try:
        # 1. Active Contact ID
        contact = db.execute(text("SELECT id, name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchone()
        active_id = str(contact.id)
        f.write(f"Active Contact: {contact.name} | ID: {active_id}\n")
        
        # 2. Purchase Orders
        f.write("\n--- Purchase Orders ---\n")
        pos = db.execute(text("SELECT id, name, partner_id FROM purchase_orders")).fetchall()
        for p in pos:
            pid = str(p.partner_id)
            match = "MATCH" if pid == active_id else "MISMATCH"
            f.write(f"PO {p.name} | Partner: {pid} | {match}\n")
            if match == "MISMATCH":
                # Check if this Partner ID exists in contacts
                exists = db.execute(text("SELECT name FROM crm_contacts WHERE id = :id"), {"id": p.partner_id}).fetchone()
                status = f"Exists: {exists[0]}" if exists else "DOES NOT EXIST"
                f.write(f"    -> Status: {status}\n")

        # 3. Account Move Lines
        f.write("\n--- Account Move Lines (Sample) ---\n")
        lines = db.execute(text("SELECT id, partner_id, name FROM account_move_line WHERE partner_id IS NOT NULL LIMIT 10")).fetchall()
        for l in lines:
            pid = str(l.partner_id)
            match = "MATCH" if pid == active_id else "MISMATCH"
            f.write(f"Line {l.id} | Name: {l.name} | Partner: {pid} | {match}\n")

    except Exception as e:
        f.write(f"Error: {e}\n")
    finally:
        db.close()
