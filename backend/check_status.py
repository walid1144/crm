import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text
db = SessionLocal()

# Check posted invoice entries
result = db.execute(text("SELECT COUNT(*) FROM account_move WHERE move_type = 'out_invoice' AND state = 'posted'")).fetchone()
print(f'Posted invoice entries: {result[0]}')

# Check draft
result2 = db.execute(text("SELECT COUNT(*) FROM account_move WHERE move_type = 'out_invoice' AND state = 'draft'")).fetchone()
print(f'Draft invoice entries: {result2[0]}')

db.close()
