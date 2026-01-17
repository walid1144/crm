"""
Check bills for x3 vendor
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

# Get tenant
tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
if not tenant:
    tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
tenant_id = tenant[0]

# Find x3 vendor
vendor = db.execute(text("""
    SELECT id, name FROM crm_contacts 
    WHERE tenant_id = :tid AND name LIKE '%x3 vendor%'
"""), {"tid": str(tenant_id)}).fetchone()

if not vendor:
    print("Vendor 'x3 vendor' not found")
    # List all vendors
    vendors = db.execute(text("""SELECT name FROM crm_contacts WHERE tenant_id = :tid AND contact_type='vendor'"""), {"tid": str(tenant_id)}).fetchall()
    print("Available vendors:", [v[0] for v in vendors])
else:
    print(f"Vendor: {vendor[1]} ({vendor[0]})")
    
    # Check bills (in_invoice)
    bills = db.execute(text("""
        SELECT id, name, state, amount_total, move_type 
        FROM account_move 
        WHERE tenant_id = :tid 
        AND partner_id = :pid
    """), {"tid": str(tenant_id), "pid": str(vendor[0])}).fetchall()
    
    print(f"Bills found: {len(bills)}")
    for b in bills:
        print(f"  {b[1]} | Type: {b[4]} | State: {b[2]} | Amount: {b[3]}")

db.close()
