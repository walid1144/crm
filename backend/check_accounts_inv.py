"""
Check Accounts for Inventory/COGS
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    print("Searching for Inventory/Stock/Goods/Cost accounts...")
    accounts = db.execute(text("SELECT id, code, name, account_type, tenant_id FROM account_account WHERE name ILIKE '%Inventory%' OR name ILIKE '%Stock%' OR name ILIKE '%Goods%' OR name ILIKE '%Cost%'")).fetchall()
    
    for acc in accounts:
        print(f"{acc.code} | {acc.name} | {acc.account_type} | Tenant: {acc.tenant_id}")

except Exception as e:
    print(e)
finally:
    db.close()
