import sys
import os
sys.path.append(os.getcwd())
from modules.auth.utils import verify_password, get_password_hash
from database import SessionLocal
from modules.core.models import User

db = SessionLocal()
user = db.query(User).filter(User.email == "assa@wer.com").first()

if user:
    print(f"User found: {user.email}")
    print(f"Hash: {user.password_hash}")
    try:
        is_valid = verify_password("123456", user.password_hash)
        print(f"Password '123456' valid: {is_valid}")
    except Exception as e:
        print(f"Error verifying password: {e}")
else:
    print("User not found")
