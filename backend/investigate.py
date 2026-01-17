import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from sqlalchemy import text
import json

db = SessionLocal()

print("\n" + "="*80)
print("COMPLETE VENDOR INVESTIGATION")
print("="*80)

# 1. Get tenant info
print("\n1. TENANTS:")
tenants = db.execute(text("SELECT CAST(id AS TEXT), name FROM tenants;")).fetchall()
for t in tenants:
    print(f"   {t[1]}: {t[0]}")

# 2. Get ALL contacts with full details
print("\n2. ALL CONTACTS IN DATABASE:")
contacts = db.execute(text("""
    SELECT 
        CAST(id AS TEXT) as id,
        name, 
        email, 
        contact_type, 
        CAST(tenant_id AS TEXT) as tenant_id
    FROM crm_contacts
    ORDER BY contact_type, name;
""")).fetchall()

print(f"   Total contacts: {len(contacts)}")
for c in contacts:
    print(f"   ID: {c[0][:8]}... | {c[1]:25} | {c[2]:30} | Type: {c[3]:10} | Tenant: {c[4][:8]}...")

# 3. Specifically check vendors
print("\n3. VENDOR CONTACTS ONLY:")
vendors = db.execute(text("""
    SELECT 
        CAST(id AS TEXT),
        name, 
        email, 
        contact_type,
        CAST(tenant_id AS TEXT)
    FROM crm_contacts
    WHERE contact_type = 'vendor';
""")).fetchall()

if vendors:
    print(f"   Found {len(vendors)} vendors:")
    for v in vendors:
        print(f"   - {v[1]} ({v[2]}) | Tenant: {v[4]}")
else:
    print("   NO VENDORS FOUND!")

# 4. Check if contact_type column exists and has correct values
print("\n4. CONTACT_TYPE VALUES:")
types = db.execute(text("""
    SELECT DISTINCT contact_type, COUNT(*) 
    FROM crm_contacts 
    GROUP BY contact_type;
""")).fetchall()
for t in types:
    type_val = t[0] if t[0] else "NULL"
    print(f"   {type_val}: {t[1]} contacts")

db.close()

print("\n" + "="*80)
print("INVESTIGATION COMPLETE")
print("="*80 + "\n")
