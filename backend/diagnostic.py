import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

print("\n" + "="*70)
print("DIAGNOSTIC: Vendor Contacts Issue")
print("="*70)

# 1. Check all tenants
print("\n1. TENANTS IN DATABASE:")
tenants = db.execute(text("SELECT CAST(id AS TEXT), name FROM tenants;")).fetchall()
for t in tenants:
    print(f"   {t[1]}: {t[0]}")

# 2. Check all contacts with their tenant_id
print("\n2. ALL CONTACTS:")
contacts = db.execute(text("""
    SELECT c.name, c.email, c.contact_type, CAST(c.tenant_id AS TEXT), t.name as tenant_name
    FROM crm_contacts c
    LEFT JOIN tenants t ON c.tenant_id = t.id
    ORDER BY c.contact_type, c.name;
""")).fetchall()

for c in contacts:
    print(f"   {c[0]:20} | {c[1]:25} | Type: {c[2]:10} | Tenant: {c[4] or 'ORPHAN'}")

# 3. Count by type
print("\n3. CONTACT COUNTS BY TYPE:")
counts = db.execute(text("""
    SELECT contact_type, COUNT(*) 
    FROM crm_contacts 
    GROUP BY contact_type;
""")).fetchall()
for c in counts:
    print(f"   {c[0]}: {c[1]}")

# 4. Check if any contacts have NULL contact_type
print("\n4. CONTACTS WITH NULL contact_type:")
null_contacts = db.execute(text("""
    SELECT name, email FROM crm_contacts WHERE contact_type IS NULL;
""")).fetchall()
if null_contacts:
    for nc in null_contacts:
        print(f"   {nc[0]} ({nc[1]})")
else:
    print("   None - all contacts have a type!")

db.close()

print("\n" + "="*70)
print("DIAGNOSTIC COMPLETE")
print("="*70 + "\n")
