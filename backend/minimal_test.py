"""
Minimal test to find the exact vendor issue
"""
import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from modules.crm.crud import get_crm_contacts
from sqlalchemy import text

db = SessionLocal()

# Step 1: Get tenant
tenant = db.execute(text("SELECT CAST(id AS TEXT), name FROM tenants LIMIT 1;")).fetchone()
tenant_id = tenant[0]
print(f"Tenant: {tenant[1]} ({tenant_id[:8]}...)")

# Step 2: Check raw vendors
vendors_raw = db.execute(text("SELECT name, email, contact_type, CAST(tenant_id AS TEXT) FROM crm_contacts WHERE contact_type = 'vendor';")).fetchall()
print(f"\nRaw DB vendors: {len(vendors_raw)}")
for v in vendors_raw:
    matches = "YES" if v[3] == tenant_id else "NO"
    print(f"  {v[0]} | tenant matches: {matches}")

# Step 3: Test CRUD function
vendors_crud = get_crm_contacts(db, tenant_id=tenant_id, contact_type='vendor')
print(f"\nCRUD function vendors: {len(vendors_crud)}")
for v in vendors_crud:
    print(f"  {v.name}")

# Step 4: Test with no filter
all_contacts = get_crm_contacts(db, tenant_id=tenant_id, contact_type=None)
print(f"\nAll contacts (no filter): {len(all_contacts)}")

db.close()
