"""
Update Existing Bills to Use Inventory Account
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    # 1. Get Tenant
    tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
    tenant_id = tenant[0]
    print(f"Tenant: {tenant_id}")
    
    # 2. Get Accounts
    cogs_id = db.execute(text("SELECT id FROM account_account WHERE code='601001' AND tenant_id=:tid"), {"tid": str(tenant_id)}).fetchone()[0]
    inv_id = db.execute(text("SELECT id FROM account_account WHERE code='101001' AND tenant_id=:tid"), {"tid": str(tenant_id)}).fetchone()[0]
    
    print(f"COGS (Old): {cogs_id}")
    print(f"Inventory (New): {inv_id}")
    
    # 3. Find Lines using COGS
    # Only for 'in_invoice' (Bills)
    print("Searching for Bill lines using COGS...")
    
    lines = db.execute(text("""
        SELECT l.id, l.name, m.name as bill, l.debit 
        FROM account_move_line l
        JOIN account_move m ON l.move_id = m.id
        WHERE l.account_id = :old_id 
        AND m.move_type = 'in_invoice'
        AND m.tenant_id = :tid
    """), {"old_id": str(cogs_id), "tid": str(tenant_id)}).fetchall()
    
    print(f"Found {len(lines)} lines to update.")
    
    if lines:
        for l in lines:
            print(f"  Updating {l.bill} | Line: {l.name} | Amount: {l.debit}")
            db.execute(text("UPDATE account_move_line SET account_id = :new_id WHERE id = :lid"), {"new_id": str(inv_id), "lid": str(l.id)})
            
        db.commit()
        print("Update complete.")
    else:
        print("No lines found to update.")

except Exception as e:
    print(f"Error: {e}")
    db.rollback()
finally:
    db.close()
