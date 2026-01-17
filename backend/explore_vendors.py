"""
Explore Vendor structure and Payable accounts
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

# 1. Check Payable Accounts (201%)
accs = db.execute(text("""
    SELECT code, name, id FROM account_account 
    WHERE tenant_id = :tid AND code LIKE '201%'
    ORDER BY code
"""), {"tid": str(tenant_id)}).fetchall()

print(f"\nCurrent Payable Accounts ({len(accs)}):")
for a in accs:
    print(f"  {a[0]} - {a[1]}")

# 2. Check Vendors
vendors = db.execute(text("""
    SELECT id, name, contact_type FROM crm_contacts 
    WHERE tenant_id = :tid AND contact_type = 'vendor'
"""), {"tid": str(tenant_id)}).fetchall()

print(f"\nVendors ({len(vendors)}):")
for v in vendors:
    print(f"  {v[1]} (ID: {str(v[0])[:8]})")
    
    # Check if they have transactions
    moves = db.execute(text("""
        SELECT COUNT(*) FROM account_move_line 
        WHERE partner_id = :pid
    """), {"pid": str(v[0])}).scalar()
    print(f"    -> Transactions: {moves}")

db.close()
