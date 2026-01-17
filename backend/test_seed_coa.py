from database import SessionLocal
from modules.finance.accounting_crud import seed_coa
from sqlalchemy import text
from uuid import UUID

def test_seed():
    db = SessionLocal()
    # Get a tenant without accounts if possible, or just use any
    tenant_id_str = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()[0]
    tenant_id = UUID(str(tenant_id_str))
    
    print(f"Seeding COA for tenant: {tenant_id}")
    try:
        res = seed_coa(db, tenant_id)
        print(f"Seed Success: {res}")
    except Exception as e:
        print(f"Seed FAILED: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_seed()
