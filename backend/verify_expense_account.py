"""
Verify expense accounts 601 and 601001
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

print("\nChecking Expense Accounts:")
accs = db.execute(text("""
    SELECT id, code, name, parent_id 
    FROM account_account 
    WHERE tenant_id = :tid AND code IN ('601', '601001')
"""), {"tid": str(tenant_id)}).fetchall()

for a in accs:
    print(f"  {a[1]} | {a[2]} | ID: {a[0]} | Parent: {a[3]}")

if not accs:
    print("No expense accounts found.")

db.close()
