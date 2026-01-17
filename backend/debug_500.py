from database import SessionLocal
from modules.finance.accounting_crud import get_accounts
from modules.core.models import Tenant
import traceback

def debug_500():
    db = SessionLocal()
    tenant = db.query(Tenant).first()
    if not tenant:
        print("No tenant found")
        return
    
    print(f"Testing get_accounts for tenant {tenant.id}...")
    try:
        accounts = get_accounts(db, tenant.id)
        print(f"Successfully fetched {len(accounts)} accounts.")
    except Exception as e:
        print("FAILED to fetch accounts!")
        print(traceback.format_exc())
    finally:
        db.close()

if __name__ == "__main__":
    debug_500()
