"""
Check Schema
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    cols = db.execute(text("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'purchase_orders'")).fetchall()
    
    print("Purchase Orders Columns:")
    for c in cols:
        print(f"  {c.column_name} ({c.data_type})")

except Exception as e:
    print(e)
finally:
    db.close()
