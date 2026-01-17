from database import SessionLocal
from modules.inventory.crud import create_warehouse
from modules.inventory.schemas import WarehouseCreate
from modules.finance.accounting_crud import get_account
from modules.core.models import Tenant
import uuid

def verify():
    db = SessionLocal()
    tenant = db.query(Tenant).first()
    if not tenant:
        print("No tenant found")
        return
    
    tenant_id = tenant.id
    print(f"Testing for Tenant: {tenant.name} ({tenant_id})")
    
    # Create a test warehouse
    wh_data = WarehouseCreate(
        name="Test Warehouse " + str(uuid.uuid4())[:8],
        code="TWH-" + str(uuid.uuid4())[:4],
        address="123 Test St"
    )
    
    print(f"Creating warehouse: {wh_data.name}")
    wh = create_warehouse(db, tenant_id, wh_data)
    
    print(f"Warehouse created with ID: {wh.id}")
    print(f"Linked Account ID: {wh.account_id}")
    
    if wh.account_id:
        acc = get_account(db, tenant_id, wh.account_id)
        if acc:
            print(f"Successfully verified linked account: {acc.code} - {acc.name}")
        else:
            print("Linked account ID exists but account record not found!")
    else:
        print("FAILED: No account_id linked to warehouse")
    
    db.close()

if __name__ == "__main__":
    verify()
