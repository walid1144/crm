from fastapi.testclient import TestClient
from main import app
from database import SessionLocal
from sqlalchemy import text
from uuid import UUID

client = TestClient(app)

def get_token():
    # Login as admin
    # First, let's find the admin email
    db = SessionLocal()
    user = db.execute(text("SELECT email FROM users WHERE role = 'admin' LIMIT 1")).fetchone()
    db.close()
    
    if not user:
        return None
    
    email = user[0]
    # We don't know the password, but we can simulate the get_current_user dependency or just override it
    return email

def test_accounts_endpoint():
    # Override get_current_user to bypass authentication
    from modules.auth.dependencies import get_current_user
    from modules.core.models import User
    
    db = SessionLocal()
    user_data = db.execute(text("SELECT id, tenant_id, email, password_hash, role FROM users LIMIT 1")).fetchone()
    db.close()
    
    if not user_data:
        print("No users found!")
        return

    dummy_user = User(
        id=user_data[0],
        tenant_id=user_data[1],
        email=user_data[2],
        password_hash=user_data[3],
        role=user_data[4]
    )
    
    app.dependency_overrides[get_current_user] = lambda: dummy_user
    
    print("Hitting /accounting/accounts/ ...")
    response = client.get("/accounting/accounts/")
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error Content: {response.text}")
    else:
        print("Success!")
        
    print("\nHitting /accounting/accounts/tree/ ...")
    response = client.get("/accounting/accounts/tree/")
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error Content: {response.text}")
    else:
        print("Success!")

if __name__ == "__main__":
    test_accounts_endpoint()
