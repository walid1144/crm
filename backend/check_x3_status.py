"""
Check x3 Vendor Status
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

partner_name = "x3 vendor"

try:
    # 1. Get ID
    contact = db.execute(text("SELECT id, name FROM crm_contacts WHERE name LIKE '%x3 vendor%'")).fetchone()
    if not contact:
        print("x3 vendor not found")
        sys.exit(0)
    
    pid = str(contact.id)
    print(f"Vendor: {contact.name} ({pid})")
    
    # 2. Check POs
    print("\n--- Purchase Orders ---")
    pos = db.execute(text("SELECT id, name, status, total_amount FROM purchase_orders WHERE vendor_id = :pid"), {"pid": pid}).fetchall()
    
    for p in pos:
        print(f"PO: {p.name} | Status: {p.status} | Amount: {p.total_amount}")
        
    if not pos:
        print("No POs found for this vendor.")

    # 3. Check Bills (AccountMove)
    print("\n--- Bills (AccountMove) ---")
    bills = db.execute(text("SELECT id, name, state, amount_total FROM account_move WHERE partner_id = :pid AND move_type = 'in_invoice'"), {"pid": pid}).fetchall()
    
    for b in bills:
        print(f"Bill: {b.name} | State: {b.state} | Amount: {b.amount_total}")

    if not bills:
        print("No bills found for this vendor.")

    # 4. Check Lines
    print("\n--- Move Lines ---")
    count = db.execute(text("SELECT count(*) FROM account_move_line WHERE partner_id = :pid"), {"pid": pid}).scalar()
    print(f"Total Lines: {count}")

except Exception as e:
    print(e)
finally:
    db.close()
