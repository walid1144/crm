"""Fix: Post all draft invoice entries so they appear in General Ledger"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text
from datetime import datetime

db = SessionLocal()

# Find all draft invoices
drafts = db.execute(text("""
    SELECT id, name, ref, tenant_id, amount_total
    FROM account_move 
    WHERE move_type = 'out_invoice' AND state = 'draft'
""")).fetchall()

print(f"Found {len(drafts)} draft invoice entries")

for d in drafts:
    print(f"\nPosting: {d[1]} | {d[2]} | Amount: {d[4]}")
    
    # Update to posted state
    db.execute(text("""
        UPDATE account_move 
        SET state = 'posted', posted_at = NOW()
        WHERE id = :id
    """), {"id": str(d[0])})
    
    print(f"  -> Posted!")

db.commit()
print(f"\nDone! Posted {len(drafts)} invoice entries")

db.close()
