"""
Quick test to verify vendor contacts are being returned by the API
"""
import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from modules.crm.crud import get_crm_contacts
from sqlalchemy import text

db = SessionLocal()

# Get all contacts
print("=" * 50)
print("ALL CONTACTS IN DATABASE:")
print("=" * 50)
result = db.execute(text("SELECT name, contact_type, CAST(tenant_id AS TEXT) FROM crm_contacts;")).fetchall()
for r in result:
    print(f"  {r[0]:20} | Type: {r[1]:10} | Tenant: {r[2][:8]}...")

# Get vendors using CRUD
print("\n" + "=" * 50)
print("TESTING CRUD get_crm_contacts():")
print("=" * 50)

# Get first tenant_id
tenant_result = db.execute(text("SELECT CAST(id AS TEXT) FROM tenants LIMIT 1;")).fetchone()
if tenant_result:
    tenant_id = tenant_result[0]
    print(f"Using tenant_id: {tenant_id}")
    
    # Test with no filter
    all_contacts = get_crm_contacts(db, tenant_id=tenant_id, contact_type=None)
    print(f"\nAll contacts (no filter): {len(all_contacts)}")
    for c in all_contacts:
        print(f"  - {c.name} ({c.contact_type})")
    
    # Test with vendor filter
    vendors = get_crm_contacts(db, tenant_id=tenant_id, contact_type='vendor')
    print(f"\nVendors only: {len(vendors)}")
    for v in vendors:
        print(f"  - {v.name}")
    
    # Test with customer filter
    customers = get_crm_contacts(db, tenant_id=tenant_id, contact_type='customer')
    print(f"\nCustomers only: {len(customers)}")
    for c in customers:
        print(f"  - {c.name}")
else:
    print("No tenant found!")

db.close()
print("\n" + "=" * 50)
print("TEST COMPLETE")
print("=" * 50)
