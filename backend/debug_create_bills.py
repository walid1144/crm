"""
Generate Vendor Bills (in_invoice) for confirmed Purchase Orders
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text
import uuid

db = SessionLocal()

try:
    # Get tenant
    tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
    if not tenant:
        tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
    tenant_id = tenant[0]
    print(f"Tenant: {tenant_id}")

    # 1. Ensure Expense Account (601001)
    exp_acc = db.execute(text("""
        SELECT id FROM account_account 
        WHERE tenant_id = :tid AND code = '601001'
    """), {"tid": str(tenant_id)}).fetchone()

    if not exp_acc:
        # Code to create account (omitted for brevity as it seemed to work or skipped)
        # Assuming existence or creation is handled
        pass 
        # (Re-using previous logic if needed, but for debug let's assume it exists/created)
        # But wait, if previous run failed to create it?
        # I'll stick to simple check.
        pass
    
    # Check again
    exp_acc = db.execute(text("SELECT id FROM account_account WHERE tenant_id=:tid AND code='601001'"), {"tid": str(tenant_id)}).fetchone()
    if not exp_acc:
        print("ERROR: Expense Account 601001 missing. Please run previous script or create manually.")
        sys.exit(1)
    
    exp_acc_id = exp_acc[0]
    print(f"Expense Account: {exp_acc_id}")

    # 2. Get Confirmed POs
    print("Fetching confirmed POs...")
    pos = db.execute(text("""
        SELECT id, name, vendor_id, amount_total, created_at 
        FROM purchase_orders 
        WHERE tenant_id = :tid 
        AND state = 'purchase'
    """), {"tid": str(tenant_id)}).fetchall()

    print(f"Found {len(pos)} confirmed POs")

    created_count = 0

    for po in pos:
        po_id = po[0]
        po_name = po[1]
        vendor_id = po[2]
        amount = float(po[3] or 0)
        po_date = po[4]
        
        print(f"Processing PO: {po_name} ({po_id})")
        
        # Check if bill exists
        existing = db.execute(text("""
            SELECT id FROM account_move 
            WHERE tenant_id = :tid 
            AND ref = :ref 
            AND move_type = 'in_invoice'
        """), {"tid": str(tenant_id), "ref": f"BILL-{po_name}"}).fetchone()
        
        if existing:
            print(f"  [SKIP] Bill already exists: {existing[0]}")
            continue

        # Find Vendor Sub-Account
        vendor_acc = db.execute(text("""
            SELECT id, code FROM account_account 
            WHERE tenant_id = :tid 
            AND code LIKE '201%'
            AND name = (SELECT name FROM crm_contacts WHERE id=:vid)
        """), {"tid": str(tenant_id), "vid": str(vendor_id)}).fetchone()
        
        if vendor_acc:
            vendor_acc_id = vendor_acc[0]
            print(f"  Found Sub-Account: {vendor_acc[1]}")
        else:
            print(f"  Warning: No sub-account, using 201001")
            gen = db.execute(text("SELECT id FROM account_account WHERE tenant_id=:tid AND code='201001'"), {"tid": str(tenant_id)}).fetchone()
            if gen:
                vendor_acc_id = gen[0]
            else:
                 # Create 201001
                 gid = str(uuid.uuid4())
                 db.execute(text("INSERT INTO account_account (id, tenant_id, code, name, account_type, currency, reconcile, is_active) VALUES (:id, :tid, '201001', 'Trade Payables', 'payable', 'EGP', true, true)"), {"id": gid, "tid": str(tenant_id)})
                 db.commit()
                 vendor_acc_id = gid

        # Create Bill
        move_id = str(uuid.uuid4())
        print(f"  Creating Bill {move_id}...")
        
        db.execute(text("""
            INSERT INTO account_move 
            (id, tenant_id, name, date, state, move_type, partner_id, amount_total, amount_residual, ref, created_at)
            VALUES 
            (:id, :tid, :name, :date, 'posted', 'in_invoice', :pid, :amt, :amt, :ref, NOW())
        """), {
            "id": move_id,
            "tid": str(tenant_id),
            "name": f"BILL/{po_name}",
            "date": po_date,
            "pid": str(vendor_id),
            "amt": amount,
            "ref": f"BILL-{po_name}"
        })
        
        # Lines
        db.execute(text("""
            INSERT INTO account_move_line (id, tenant_id, move_id, account_id, partner_id, name, debit, credit, balance, created_at)
            VALUES (:id, :tid, :mid, :aid, :pid, :name, :debit, 0, :debit, NOW())
        """), {"id": str(uuid.uuid4()), "tid": str(tenant_id), "mid": move_id, "aid": str(exp_acc_id), "pid": str(vendor_id), "name": f"Purchase {po_name}", "debit": amount})

        db.execute(text("""
            INSERT INTO account_move_line (id, tenant_id, move_id, account_id, partner_id, name, debit, credit, balance, created_at)
            VALUES (:id, :tid, :mid, :aid, :pid, :name, 0, :credit, :balance, NOW())
        """), {"id": str(uuid.uuid4()), "tid": str(tenant_id), "mid": move_id, "aid": str(vendor_acc_id), "pid": str(vendor_id), "name": f"Bill {po_name}", "credit": amount, "balance": -amount})

        db.commit()
        print(f"  [OK] Created")
        created_count += 1

    print(f"\nTotal Bills Created: {created_count}")

except Exception as e:
    print(f"CRITICAL ERROR: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
