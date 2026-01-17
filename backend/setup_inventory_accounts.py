"""
Setup Inventory Accounts
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    # Get Tenant (2481...)
    tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
    if not tenant:
        print("Tenant not found")
        sys.exit(1)
    tenant_id = tenant[0]
    print(f"Tenant: {tenant_id}")
    
    # 1. Rename 601001 -> Cost of Goods Sold
    acc_601 = db.execute(text("SELECT id, name FROM account_account WHERE code='601001' AND tenant_id=:tid"), {"tid": str(tenant_id)}).fetchone()
    if acc_601:
        print(f"Found 601001: {acc_601.name}")
        if acc_601.name != "Cost of Goods Sold":
            print("  Renaming to 'Cost of Goods Sold'...")
            db.execute(text("UPDATE account_account SET name='Cost of Goods Sold' WHERE id=:id"), {"id": acc_601.id})
            db.commit()
    else:
        print("601001 not found")

    # 2. Create 101001 -> Inventory Valuation (Asset)
    acc_101 = db.execute(text("SELECT id FROM account_account WHERE code='101001' AND tenant_id=:tid"), {"tid": str(tenant_id)}).fetchone()
    if not acc_101:
        print("Creating 101001 - Inventory Valuation...")
        import uuid
        new_id = str(uuid.uuid4())
        # Account Type: 'asset_current' or just 'asset_current' (need to match enum)
        # Using 'asset_current'
        db.execute(text("""
            INSERT INTO account_account (id, tenant_id, code, name, account_type, internal_group, reconcilable, created_at)
            VALUES (:id, :tid, '101001', 'Inventory Valuation', 'asset_current', 'asset', TRUE, NOW())
        """), {
            "id": new_id, "tid": str(tenant_id)
        })
        db.commit()
        print("  Created.")
    else:
        print("101001 exists.")

except Exception as e:
    print(f"Error: {e}")
    db.rollback()
finally:
    db.close()
