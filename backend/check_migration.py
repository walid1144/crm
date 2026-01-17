import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

# Check for LEGACY entries
result = db.execute(text("SELECT name, ref, amount_total, state FROM account_move WHERE ref LIKE 'LEGACY%'")).fetchall()

print(f'Legacy journal entries found: {len(result)}')
for r in result:
    print(f'  Name: {r[0]} | Ref: {r[1]} | Amount: {r[2]} | State: {r[3]}')

db.close()
