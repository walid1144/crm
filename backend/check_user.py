import sys
import os
sys.path.append(os.getcwd())
from database import SessionLocal
from modules.core.models import User

db = SessionLocal()
user = db.query(User).filter(User.email == "assa@wer.com").first()
if user:
    print(f"User found: {user.email}, ID: {user.id}")
else:
    print("User not found")
