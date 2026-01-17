import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from modules.crm.crud import get_crm_contacts
from sqlalchemy import text

db = SessionLocal()

print("\n" + "="*80)
print("VENDOR CONTACTS DIAGNOSTIC")
print("="*80)

# Get the first tenant
tenant = db.execute(text("SELECT CAST(id AS TEXT), name FROM tenants LIMIT 1;")).fetchone()
if not tenant:
    print("ERROR: No tenants found!")
    db.close()
    sys.exit(1)

tenant_id = tenant[0]
tenant_name = tenant[1]

print(f"\nUsing Tenant: {tenant_name} ({tenant_id[:8]}...)")

# Check raw database
print("\n1. RAW DATABASE - All contacts:")
all_raw = db.execute(text("""
    SELECT name, email, contact_type, CAST(tenant_id AS TEXT)
    FROM crm_contacts
    ORDER BY contact_type, name;
""")).fetchall()

for c in all_raw:
    tenant_match = "✓" if c[3] == tenant_id else "✗ WRONG TENANT"
    print(f"   {c[0]:25} | {c[1]:30} | Type: {c[2]:10} | {tenant_match}")

# Check vendors in database
print("\n2. RAW DATABASE - Vendors only:")
vendors_raw = db.execute(text("""
    SELECT name, email, CAST(tenant_id AS TEXT)
    FROM crm_contacts
    WHERE contact_type = 'vendor';
""")).fetchall()

if vendors_raw:
    for v in vendors_raw:
        tenant_match = "✓ MATCH" if v[2] == tenant_id else f"✗ MISMATCH (tenant: {v[2][:8]}...)"
        print(f"   {v[0]:25} | {v[1]:30} | {tenant_match}")
else:
    print("   NO VENDORS FOUND IN DATABASE!")

# Check using CRUD function
print(f"\n3. CRUD FUNCTION - get_crm_contacts(tenant_id='{tenant_id[:8]}...', contact_type='vendor'):")
vendors_crud = get_crm_contacts(db, tenant_id=tenant_id, contact_type='vendor')
if vendors_crud:
    print(f"   Found {len(vendors_crud)} vendors:")
    for v in vendors_crud:
        print(f"   - {v.name} ({v.email})")
else:
    print("   NO VENDORS RETURNED BY CRUD FUNCTION!")

# Check all contacts using CRUD
print(f"\n4. CRUD FUNCTION - get_crm_contacts(tenant_id='{tenant_id[:8]}...', contact_type=None):")
all_crud = get_crm_contacts(db, tenant_id=tenant_id, contact_type=None)
print(f"   Found {len(all_crud)} total contacts")

db.close()

print("\n" + "="*80)
print("DIAGNOSTIC COMPLETE")
print("="*80 + "\n")
