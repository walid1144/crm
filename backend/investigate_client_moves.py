"""
Investigate transaction accounts for clients - FIXED
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

# Get tenant (current user's tenant)
tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
if not tenant:
    tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
tenant_id = tenant[0]

print(f"Tenant: {tenant_id}")

# 1. Get a client who has transactions
print("\n=== Clients with Transactions ===")
clients_with_moves = db.execute(text("""
    SELECT DISTINCT p.name, p.id
    FROM account_move_line l
    JOIN account_move m ON l.move_id = m.id
    JOIN crm_contacts p ON l.partner_id = p.id
    JOIN account_account a ON l.account_id = a.id
    WHERE m.tenant_id = :tid 
    AND a.code LIKE '106%'
"""), {"tid": str(tenant_id)}).fetchall()

for c in clients_with_moves[:5]:
    print(f"Client: {c[0]} ({str(c[1])[:8]})")
    
    # Check their sub-account
    sub_acc = db.execute(text("""
        SELECT id, code, name FROM account_account 
        WHERE tenant_id = :tid AND name = :name AND code LIKE '106%'
    """), {"tid": str(tenant_id), "name": c[0]}).fetchone()
    
    if sub_acc:
        print(f"  Has Sub-Account: {sub_acc[1]} - {sub_acc[2]} (ID: {str(sub_acc[0])[:8]})")
    else:
        print(f"  NO Sub-Account found!")

    # Check which account their transactions use
    move_accs = db.execute(text("""
        SELECT DISTINCT a.code, a.name, a.id, COUNT(*)
        FROM account_move_line l
        JOIN account_account a ON l.account_id = a.id
        WHERE l.partner_id = :pid AND a.code LIKE '106%'
        GROUP BY a.code, a.name, a.id
    """), {"pid": str(c[1])}).fetchall()
    
    for ma in move_accs:
        print(f"  Transactions on: {ma[0]} - {ma[1]} (Count: {ma[3]})")
        if sub_acc and str(ma[2]) != str(sub_acc[0]):
            print(f"    -> MISMATCH! Should be on {sub_acc[1]}")

db.close()
