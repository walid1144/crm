import sys
import os
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
from modules.core.models import Tenant

def test_tenant_creation():
    print("Connecting to database...")
    db = SessionLocal()
    try:
        print("Checking if 'tenants' table exists...")
        # Try to count tenants
        count = db.query(Tenant).count()
        print(f"Current tenant count: {count}")
        
        print("Attempting to create a test tenant...")
        test_tenant = Tenant(name="Test Tenant", plan="basic")
        db.add(test_tenant)
        db.commit()
        db.refresh(test_tenant)
        print(f"Created tenant with ID: {test_tenant.id}")
        
        # Cleanup
        db.delete(test_tenant)
        db.commit()
        print("Test tenant cleaned up.")
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    # Add backend to path to allow imports
    sys.path.append(os.getcwd())
    test_tenant_creation()
