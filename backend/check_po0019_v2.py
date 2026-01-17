"""
Check PO0019 Status (Fixed)
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    # Use state and amount_total based on check_schema
    po = db.execute(text("SELECT name, state, vendor_id, amount_total FROM purchase_orders WHERE name LIKE '%PO0019%'")).fetchone()
    if po:
        print(f"PO: {po.name}")
        print(f"Status: {po.state}")
        print(f"Vendor: {po.vendor_id}")
        
        # Check bills for this vendor
        bills = db.execute(text("SELECT id, name, state FROM account_move WHERE partner_id = :pid"), {"pid": str(po.vendor_id)}).fetchall()
        print(f"Bills for vendor: {len(bills)}")
        for b in bills:
            print(f"  {b.name} ({b.state})")
            
    else:
        print("PO0019 not found")

except Exception as e:
    print(e)
finally:
    db.close()
