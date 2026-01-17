from database import SessionLocal
from modules.finance.accounting_router import list_accounts, get_account_tree
from modules.core.models import User
from pydantic import TypeAdapter
from modules.finance.accounting_schemas import AccountResponse, AccountTreeResponse
from typing import List
from sqlalchemy import text
from uuid import UUID

def test_direct():
    db = SessionLocal()
    user_data = db.execute(text("SELECT id, tenant_id FROM users LIMIT 1")).fetchone()
    
    if not user_data:
        print("No user found")
        return

    dummy_user = User(id=user_data[0], tenant_id=user_data[1])
    
    print("Testing list_accounts...")
    try:
        res = list_accounts(current_user=dummy_user, db=db)
        print(f"Got {len(res)} accounts from CRUD.")
        
        # Manually validate against response model
        adapter = TypeAdapter(List[AccountResponse])
        validated = adapter.validate_python(res)
        print("Successfully validated List[AccountResponse]!")
        
    except Exception as e:
        print(f"list_accounts FAILED: {e}")
        import traceback
        traceback.print_exc()

    print("\nTesting get_account_tree...")
    try:
        res_tree = get_account_tree(current_user=dummy_user, db=db)
        print(f"Got {len(res_tree)} root accounts from CRUD.")
        
        # Manually validate against response model
        adapter_tree = TypeAdapter(List[AccountTreeResponse])
        validated_tree = adapter_tree.validate_python(res_tree)
        print("Successfully validated List[AccountTreeResponse]!")
        
    except Exception as e:
        print(f"get_account_tree FAILED: {e}")
        import traceback
        traceback.print_exc()

    db.close()

if __name__ == "__main__":
    test_direct()
