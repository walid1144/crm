import sys
import os
from sqlalchemy import text
from sqlalchemy.orm import Session
# Add current directory to path
sys.path.append(os.getcwd())

from database import SessionLocal, engine, Base
from modules.core.models import Tenant

def diagnose():
    print("--- Database Diagnostics ---")
    print(f"Current Directory: {os.getcwd()}")
    
    # 1. Test Engine Connectivity
    print("\n1. Testing Engine Connectivity...")
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("SUCCESS: Engine connected to database.")
    except Exception as e:
        print(f"FAILURE: Could not connect to database engine.\nError: {e}")
        return

    # 2. Test UUID Extension
    print("\n2. Checking 'uuid-ossp' extension...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT extname FROM pg_extension WHERE extname = 'uuid-ossp';")).fetchone()
            if result:
                print("SUCCESS: 'uuid-ossp' extension is enabled.")
            else:
                print("WARNING: 'uuid-ossp' extension is NOT found in pg_extension.")
    except Exception as e:
        print(f"Error checking extensions: {e}")

    # 3. Check Tables
    print("\n3. Checking 'tenants' table...")
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'tenants');")).fetchone()
            if result[0]:
                print("SUCCESS: 'tenants' table exists.")
            else:
                print("FAILURE: 'tenants' table does NOT exist.")
    except Exception as e:
        print(f"Error checking tables: {e}")

    # 4. Attempt Tenant Creation (Simulation of the failing endpoint)
    print("\n4. Attempting Tenant Creation...")
    db = SessionLocal()
    try:
        test_tenant = Tenant(name="Diagnostic Test Tenant", plan="basic")
        db.add(test_tenant)
        print("Added tenant to session. Committing...")
        db.commit()
        db.refresh(test_tenant)
        print(f"SUCCESS: Created tenant with ID: {test_tenant.id}")
        
        # Cleanup
        db.delete(test_tenant)
        db.commit()
        print("Cleanup successful.")
    except Exception as e:
        print(f"FAILURE: Tenant creation failed.\nError: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    diagnose()
