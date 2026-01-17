"""
Debug Consistency
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

with open('consistency.txt', 'w', encoding='utf-8') as f:
    try:
        # Get Candidate ID
        contact = db.execute(text("SELECT id, name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchone()
        f.write(f"Contact: {contact.name} ({contact.id}) {type(contact.id)}\n")
        cid_str = str(contact.id)
        
        # Check Lines
        f.write("Checking lines in DB...\n")
        lines = db.execute(text("SELECT id, partner_id FROM account_move_line WHERE partner_id IS NOT NULL")).fetchall()
        
        f.write(f"Found {len(lines)} total lines with partner_id.\n")
        
        found_count = 0
        for l in lines:
            lid = l.id
            pid = l.partner_id
            pid_str = str(pid)
            
            if pid_str == cid_str:
                found_count += 1
                if found_count <= 1:
                    f.write(f"MATCH! Line {lid} has partner {pid}\n")
        
        f.write(f"Total Matches: {found_count}\n")
        
    except Exception as e:
        f.write(f"Error: {e}\n")
    finally:
        db.close()
