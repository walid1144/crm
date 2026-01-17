"""Detailed check of invoice entries in tenant 2481"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

tenant_result = db.execute(text("""
    SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'
""")).fetchone()

tenant_id = tenant_result[0]

# Check out_invoice moves and their lines
moves = db.execute(text("""
    SELECT m.id, m.name, m.ref, m.state, m.amount_total
    FROM account_move m
    WHERE m.tenant_id = :tid AND m.move_type = 'out_invoice'
"""), {"tid": str(tenant_id)}).fetchall()

print(f"=== Out Invoice Moves ({len(moves)}) ===")
for m in moves:
    print(f"\n{m[1]} | {m[2]} | State: {m[3]} | Total: {m[4]}")
    
    lines = db.execute(text("""
        SELECT a.code, a.name, l.debit, l.credit, l.name as label
        FROM account_move_line l
        JOIN account_account a ON l.account_id = a.id
        WHERE l.move_id = :mid
    """), {"mid": str(m[0])}).fetchall()
    
    for l in lines:
        print(f"  {l[0]} {l[1]} | D:{l[2]} C:{l[3]} | {l[4]}")

# Also check what the General Ledger query looks for
print("\n=== Account 106 for this tenant ===")
acc = db.execute(text("""
    SELECT id, code, name FROM account_account
    WHERE tenant_id = :tid AND code = '106'
"""), {"tid": str(tenant_id)}).fetchone()

if acc:
    print(f"Account: {acc[1]} - {acc[2]} | ID: {acc[0]}")
else:
    print("Account 106 not found!")

# Check 106001
acc2 = db.execute(text("""
    SELECT id, code, name FROM account_account
    WHERE tenant_id = :tid AND code = '106001'
"""), {"tid": str(tenant_id)}).fetchone()

if acc2:
    print(f"Account: {acc2[1]} - {acc2[2]} | ID: {acc2[0]}")
else:
    print("Account 106001 not found!")

db.close()
