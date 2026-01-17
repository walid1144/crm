"""
Find account for x3 vendor
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()
tenant_id = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()[0]

res = db.execute(text("""
    SELECT id, code, name FROM account_account 
    WHERE tenant_id = :tid 
    AND (name LIKE '%x3 vendor%' OR code LIKE '201%')
"""), {"tid": str(tenant_id)}).fetchall()

for r in res:
    print(f"{r[1]} | {r[2]} | {r[0]}")

db.close()
