import requests
from database import SessionLocal
from sqlalchemy import text
from jose import jwt
from modules.auth.utils import SECRET_KEY, ALGORITHM
from uuid import UUID

def get_valid_token():
    db = SessionLocal()
    user = db.execute(text("SELECT email, tenant_id FROM users LIMIT 1")).fetchone()
    db.close()
    
    if not user:
        return None
    
    payload = {
        "sub": user[0],
        "tenant_id": str(user[1])
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token

def hit_server():
    token = get_valid_token()
    if not token:
        print("No token")
        return
        
    headers = {"Authorization": f"Bearer {token}"}
    
    print("Hitting localhost:8002/accounting/accounts/ ...")
    try:
        r = requests.get("http://localhost:8002/accounting/accounts/", headers=headers, timeout=5)
        print(f"Status: {r.status_code}")
        print(f"Text: {r.text}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    hit_server()
