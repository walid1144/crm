"""
Check Purchase Orders using generated SQL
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
print(f"Tenant: {tenant_id}")

pos = db.execute(text("""
    SELECT po.id, po.name, po.state, po.amount_total, v.name 
    FROM purchase_orders po
    LEFT JOIN crm_contacts v ON po.vendor_id = v.id
    WHERE po.tenant_id = :tid
"""), {"tid": str(tenant_id)}).fetchall()

print(f"\nPurchase Orders ({len(pos)}):")
for po in pos:
    print(f"  {po[1]} | State: {po[2]} | Vendor: {po[4]} | Amount: {po[3]}")

db.close()
