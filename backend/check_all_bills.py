"""
Check ALL bills in the system to find where they are
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

print("Checking ALL in_invoice moves...")
bills = db.execute(text("""
    SELECT m.id, m.name, m.tenant_id, p.name 
    FROM account_move m 
    LEFT JOIN crm_contacts p ON m.partner_id = p.id
    WHERE m.move_type = 'in_invoice'
""")).fetchall()

print(f"Total Bills Found: {len(bills)}")
for b in bills:
    print(f"  Bill: {b[1]} | Tenant: {b[2]} | Partner: {b[3]}")

if len(bills) == 0:
    print("\nNo bills found in the entire system.")
    
    # Check Purchase Orders maybe?
    pos = db.execute(text("""
        SELECT id, name, tenant_id, status FROM purchase_order
    """)).fetchall()
    print(f"\nTotal Purchase Orders: {len(pos)}")
    for p in pos:
        print(f"  PO: {p[1]} | Tenant: {p[2]} | Status: {p[3]}")

db.close()
