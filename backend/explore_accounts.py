"""Explore current accounts and contacts structure"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

# Get the user's current tenant (2481)
tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
if not tenant:
    tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
tenant_id = tenant[0]
print(f"Tenant: {tenant_id}")

# Check current 106 accounts
accs = db.execute(text("""
    SELECT code, name, account_type, id FROM account_account 
    WHERE tenant_id = :tid AND code LIKE '106%'
    ORDER BY code
"""), {"tid": str(tenant_id)}).fetchall()

print(f"\nCurrent 106 accounts ({len(accs)}):")
for a in accs:
    print(f"  {a[0]} - {a[1]} (Type: {a[2]})")

# Get 106 parent account ID for linking
parent_106 = None
for a in accs:
    if a[0] == '106':
        parent_106 = a[3]
        break

print(f"\nParent 106 ID: {parent_106}")

# Check contacts (customers)
contacts = db.execute(text("""
    SELECT id, name, contact_type FROM crm_contacts 
    WHERE tenant_id = :tid
    ORDER BY name
"""), {"tid": str(tenant_id)}).fetchall()

print(f"\nContacts/Clients ({len(contacts)}):")
for c in contacts[:15]:
    print(f"  {str(c[0])[:8]}... | {c[1]} | Type: {c[2]}")

db.close()
