"""
Migrate existing transactions to Client Sub-Accounts
Moves lines from generic "Trade Receivables" (106001) to specific client accounts (e.g. 106005)
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text

def run():
    db = SessionLocal()
    
    try:
        # Get tenant
        tenant = db.execute(text("SELECT id FROM tenants WHERE CAST(id as TEXT) LIKE '2481%'")).fetchone()
        if not tenant:
            tenant = db.execute(text("SELECT id FROM tenants LIMIT 1")).fetchone()
        tenant_id = tenant[0]
        print(f"Tenant: {tenant_id}")
        
        # 1. Get generic receivable accounts (106001, 106)
        generic_accs = db.execute(text("""
            SELECT id, code FROM account_account 
            WHERE tenant_id = :tid AND (code = '106001' OR code = '106')
        """), {"tid": str(tenant_id)}).fetchall()
        
        generic_ids = [str(a[0]) for a in generic_accs]
        print(f"Generic Account IDs: {generic_ids}")
        
        if not generic_ids:
            print("No generic accounts found!")
            return

        # 2. Get all client sub-accounts
        # We assume any 106xxx account that is NOT 106001 is a client account
        client_accs = db.execute(text("""
            SELECT id, code, name FROM account_account 
            WHERE tenant_id = :tid 
            AND code LIKE '106%' 
            AND code != '106' 
            AND code != '106001'
        """), {"tid": str(tenant_id)}).fetchall()
        
        print(f"Found {len(client_accs)} client sub-accounts")
        
        migrated_count = 0
        
        for acc in client_accs:
            acc_id = acc[0]
            code = acc[1]
            name = acc[2]
            
            # Find the partner for this account
            # We matched by name during creation
            partner = db.execute(text("""
                SELECT id FROM crm_contacts 
                WHERE tenant_id = :tid AND name = :name
            """), {"tid": str(tenant_id), "name": name}).fetchone()
            
            if not partner:
                print(f"  [SKIP] Account {code} - Current name '{name}' not found in contacts")
                continue
                
            partner_id = partner[0]
            
            # Find lines for this partner that are on generic accounts
            lines_to_move = db.execute(text(f"""
                SELECT COUNT(*) FROM account_move_line 
                WHERE partner_id = :pid 
                AND account_id IN :gids
            """), {"pid": str(partner_id), "gids": tuple(generic_ids)}).scalar()
            
            if lines_to_move > 0:
                print(f"  Migrating {lines_to_move} lines for {name} ({code})...")
                
                # Update the lines
                db.execute(text(f"""
                    UPDATE account_move_line 
                    SET account_id = :new_acc_id
                    WHERE partner_id = :pid 
                    AND account_id IN :gids
                """), {
                    "new_acc_id": str(acc_id), 
                    "pid": str(partner_id), 
                    "gids": tuple(generic_ids)
                })
                
                migrated_count += lines_to_move
            else:
                # print(f"  [OK] {name} - No generic lines found")
                pass
        
        db.commit()
        print(f"\n{'='*50}")
        print(f"Migration Complete!")
        print(f"Total lines moved: {migrated_count}")
        print("="*50)
        
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    run()
