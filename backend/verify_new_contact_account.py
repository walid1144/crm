"""
Verify auto-creation of accounting sub-account for new contacts
Fixing imports to ensure all models are loaded
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
# Import ALL models to ensure metadata is populated
from modules.core.models import User, Tenant
from modules.crm.models import CRMContact
from modules.finance.accounting_models import AccountAccount
from modules.crm import crud, schemas
from sqlalchemy import text
import uuid

db = SessionLocal()

# Get tenant
tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
tenant_id = tenant[0]

# 1. Create a new contact
print("Creating new test contact...")
new_contact_name = f"Test Client {uuid.uuid4().hex[:6]}"
contact_data = schemas.ContactCreate(
    name=new_contact_name,
    email=f"test_{uuid.uuid4().hex[:6]}@example.com",
    contact_type="customer"
)

# Call the CRUD function directly
new_contact = crud.create_crm_contact(
    db=db,
    tenant_id=tenant_id,
    name=contact_data.name,
    email=contact_data.email,
    contact_type=contact_data.contact_type
)

print(f"Created contact: {new_contact.name} (ID: {new_contact.id})")

# 2. Check if account exists
account = db.query(AccountAccount).filter(
    AccountAccount.tenant_id == tenant_id,
    AccountAccount.name == new_contact_name
).first()

if account:
    print(f"SUCCESS: Found accounting account for {new_contact_name}")
    print(f"  Code: {account.code}")
    print(f"  ID: {account.id}")
    print(f"  Parent ID: {account.parent_id}")
else:
    print(f"FAILURE: No accounting account found for {new_contact_name}")

db.close()
