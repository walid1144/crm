
from auth import get_password_hash
try:
    print(f"Hash: {get_password_hash('test')}")
except Exception as e:
    print(f"Error: {e}")
