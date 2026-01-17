from database import SessionLocal
from modules.finance.accounting_crud import get_account_tree
from modules.finance.accounting_schemas import AccountTreeResponse
import json
from uuid import UUID

def test_serialization():
    db = SessionLocal()
    # Replace with a valid tenant_id from the database
    tenant_id_str = db.execute(text("SELECT tenant_id FROM account_account LIMIT 1")).fetchone()[0]
    tenant_id = UUID(str(tenant_id_str))
    
    print(f"Testing serialization for tenant: {tenant_id}")
    
    roots = get_account_tree(db, tenant_id)
    print(f"Found {len(roots)} root accounts.")
    
    try:
        # Pydantic v2 serialization - Tree
        serialized_tree = [AccountTreeResponse.model_validate(r).model_dump() for r in roots]
        print("Successfully serialized Tree to dict!")
        
        # Test Flat List
        from modules.finance.accounting_crud import get_accounts
        from modules.finance.accounting_schemas import AccountResponse
        accounts = get_accounts(db, tenant_id)
        print(f"Found {len(accounts)} total accounts.")
        serialized_flat = [AccountResponse.model_validate(a).model_dump() for a in accounts]
        print("Successfully serialized Flat List to dict!")
        
        # Test JSON serialization
        json_data = json.dumps(serialized_flat, default=str)
        print("Successfully serialized JSON!")
        
    except Exception as e:
        print(f"Serialization ERROR: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    from sqlalchemy import text
    test_serialization()
