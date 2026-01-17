"""
Debug Report Simple
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

partner_name = "x3 vendor"
tenant_id_prefix = "2481"

try:
    tenant = db.execute(text(f"SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '{tenant_id_prefix}%'")).fetchone()
    tenant_id = tenant[0]
    
    partner = db.execute(text(f"SELECT id FROM crm_contacts WHERE name LIKE '%{partner_name}%'")).fetchone()
    if not partner:
        print("Partner missing")
        sys.exit(1)
    partner_id = partner[0]
    print(f"Partner: {partner_id}")

    # 1. Count Lines for Partner
    c1 = db.execute(text("SELECT count(*) FROM account_move_line WHERE partner_id = :pid AND tenant_id = :tid"), {"pid": str(partner_id), "tid": str(tenant_id)}).scalar()
    print(f"1. Lines for Partner: {c1}")

    # 2. Count Posted Lines
    c2 = db.execute(text("""
        SELECT count(*) 
        FROM account_move_line l
        JOIN account_move m ON l.move_id = m.id
        WHERE l.partner_id = :pid AND l.tenant_id = :tid AND m.state = 'posted'
    """), {"pid": str(partner_id), "tid": str(tenant_id)}).scalar()
    print(f"2. Posted Lines: {c2}")

    # 3. Count Payable/Receivable Lines
    c3 = db.execute(text("""
        SELECT count(*) 
        FROM account_move_line l
        JOIN account_account a ON l.account_id = a.id
        WHERE l.partner_id = :pid AND l.tenant_id = :tid 
        AND a.account_type IN ('payable', 'receivable')
    """), {"pid": str(partner_id), "tid": str(tenant_id)}).scalar()
    print(f"3. Payable/Receivable Lines: {c3}")
    
    # 4. Check Date
    d = db.execute(text("""
        SELECT m.date, m.name
        FROM account_move_line l
        JOIN account_move m ON l.move_id = m.id
        WHERE l.partner_id = :pid AND l.tenant_id = :tid 
        LIMIT 1
    """), {"pid": str(partner_id), "tid": str(tenant_id)}).fetchone()
    if d:
        print(f"4. Sample Date: {d[0]} Name: {d[1]}")
    else:
        print("4. No lines to check date")

except Exception as e:
    print(f"Error: {e}")
finally:
    db.close()
