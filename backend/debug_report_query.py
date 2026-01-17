"""
Debug Partner Ledger Query
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text
from modules.finance.accounting_models import AccountMove, AccountMoveLine, AccountAccount
from datetime import date

db = SessionLocal()

partner_name = "x3 vendor"
tenant_id_prefix = "2481"

try:
    # 1. Get Tenant
    tenant = db.execute(text(f"SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '{tenant_id_prefix}%'")).fetchone()
    tenant_id = tenant[0]
    print(f"Tenant: {tenant_id}")

    # 2. Get Partner
    partner = db.execute(text(f"SELECT id FROM crm_contacts WHERE name LIKE '%{partner_name}%'")).fetchone()
    if not partner:
        print("Partner not found")
        sys.exit(1)
    partner_id = partner[0]
    print(f"Partner: {partner_name} ({partner_id})")

    # 3. Check AccountMoveLine directly
    print("\n--- Raw Lines Check ---")
    lines = db.execute(text("""
        SELECT l.id, l.name, l.debit, l.credit, l.account_id, a.code, a.account_type, m.state, m.date
        FROM account_move_line l
        JOIN account_move m ON l.move_id = m.id
        JOIN account_account a ON l.account_id = a.id
        WHERE l.partner_id = :pid AND l.tenant_id = :tid
    """), {"pid": str(partner_id), "tid": str(tenant_id)}).fetchall()
    
    print(f"Found {len(lines)} raw lines for partner:")
    for l in lines:
        print(f"  Ref: {l[1]} | Dr: {l[2]} Cr: {l[3]} | Acc: {l[5]} ({l[6]}) | State: {l[7]} | Date: {l[8]}")

    # 4. Check API Query Logic
    print("\n--- API Query Logic ---")
    # mimicking accounting_crud.py
    from_date = date(2025, 1, 1)
    to_date = date(2025, 12, 31) # Wide range
    
    # Just query count with filters
    q = text("""
        SELECT count(*)
        FROM account_move_line l
        JOIN account_move m ON l.move_id = m.id
        JOIN account_account a ON l.account_id = a.id
        WHERE l.partner_id = :pid
        AND m.tenant_id = :tid
        AND m.state = 'posted'
        AND m.date >= :d1 AND m.date <= :d2
        AND a.account_type IN ('receivable', 'payable')
    """)
    
    count = db.execute(q, {
        "pid": str(partner_id), "tid": str(tenant_id),
        "d1": from_date, "d2": to_date
    }).scalar()
    
    print(f"API Logic Count matches: {count}")
    
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
