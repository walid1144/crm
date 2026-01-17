"""
Direct SQL Migration - Create journal entries for existing invoices
"""
import sys
sys.path.insert(0, '.')
from database import SessionLocal
from sqlalchemy import text
from datetime import datetime
import uuid

def run():
    db = SessionLocal()
    
    try:
        # Get invoices
        invoices = db.execute(text("""
            SELECT id, tenant_id, contact_id, total_amount, created_at 
            FROM invoices
        """)).fetchall()
        
        print(f"Found {len(invoices)} legacy invoices")
        
        for inv in invoices:
            inv_id = inv[0]
            tenant_id = inv[1]
            contact_id = inv[2]
            total = float(inv[3]) if inv[3] else 0
            created_at = inv[4]
            
            print(f"\nInvoice: {str(inv_id)[:8]}...")
            print(f"  Amount: {total}")
            
            if total <= 0:
                print("  SKIPPED: Zero amount")
                continue
            
            # Get accounts for this tenant
            rec_acc = db.execute(text("""
                SELECT id FROM account_account 
                WHERE tenant_id = :tid AND code = '106001'
            """), {"tid": str(tenant_id)}).fetchone()
            
            rev_acc = db.execute(text("""
                SELECT id FROM account_account 
                WHERE tenant_id = :tid AND code = '401001'
            """), {"tid": str(tenant_id)}).fetchone()
            
            if not rec_acc:
                # Try to find any receivable account
                rec_acc = db.execute(text("""
                    SELECT id FROM account_account 
                    WHERE tenant_id = :tid AND account_type = 'receivable'
                    LIMIT 1
                """), {"tid": str(tenant_id)}).fetchone()
            
            if not rev_acc:
                # Try to find any income/revenue account  
                rev_acc = db.execute(text("""
                    SELECT id FROM account_account 
                    WHERE tenant_id = :tid AND (account_type = 'income' OR code LIKE '4%')
                    LIMIT 1
                """), {"tid": str(tenant_id)}).fetchone()
            
            if not rec_acc or not rev_acc:
                print(f"  ERROR: Missing accounts (Rec: {rec_acc}, Rev: {rev_acc})")
                continue
            
            rec_id = rec_acc[0]
            rev_id = rev_acc[0]
            print(f"  Receivable: {str(rec_id)[:8]}...")
            print(f"  Revenue: {str(rev_id)[:8]}...")
            
            # Check if contact exists
            contact_valid = None
            if contact_id:
                c = db.execute(text("SELECT id FROM crm_contacts WHERE id = :cid"), {"cid": str(contact_id)}).fetchone()
                if c:
                    contact_valid = contact_id
            
            # Generate move name
            year = datetime.now().year
            count_result = db.execute(text("""
                SELECT COUNT(*) FROM account_move 
                WHERE tenant_id = :tid AND move_type = 'out_invoice'
            """), {"tid": str(tenant_id)}).fetchone()
            count = count_result[0] if count_result else 0
            move_name = f"INV/{year}/{str(count + 1).zfill(4)}"
            
            move_id = str(uuid.uuid4())
            inv_date = created_at.date() if created_at else datetime.now().date()
            
            # Create account_move
            db.execute(text("""
                INSERT INTO account_move 
                (id, tenant_id, name, ref, date, move_type, partner_id, state, 
                 amount_total, amount_residual, currency, exchange_rate, created_at, posted_at)
                VALUES 
                (:id, :tenant_id, :name, :ref, :date, 'out_invoice', :partner_id, 'posted',
                 :total, :total, 'EGP', 1.0, NOW(), NOW())
            """), {
                "id": move_id,
                "tenant_id": str(tenant_id),
                "name": move_name,
                "ref": f"LEGACY-{str(inv_id)[:8]}",
                "date": inv_date,
                "partner_id": str(contact_valid) if contact_valid else None,
                "total": total
            })
            
            # Create debit line (Receivable)
            db.execute(text("""
                INSERT INTO account_move_line
                (id, move_id, account_id, partner_id, name, debit, credit, balance, date, created_at)
                VALUES 
                (:id, :move_id, :account_id, :partner_id, :name, :debit, 0, :balance, :date, NOW())
            """), {
                "id": str(uuid.uuid4()),
                "move_id": move_id,
                "account_id": str(rec_id),
                "partner_id": str(contact_valid) if contact_valid else None,
                "name": f"Legacy Invoice {str(inv_id)[:8]}",
                "debit": total,
                "balance": total,
                "date": inv_date
            })
            
            # Create credit line (Revenue)
            db.execute(text("""
                INSERT INTO account_move_line
                (id, move_id, account_id, partner_id, name, debit, credit, balance, date, created_at)
                VALUES 
                (:id, :move_id, :account_id, :partner_id, :name, 0, :credit, :balance, :date, NOW())
            """), {
                "id": str(uuid.uuid4()),
                "move_id": move_id,
                "account_id": str(rev_id),
                "partner_id": str(contact_valid) if contact_valid else None,
                "name": "Sales Revenue",
                "credit": total,
                "balance": -total,
                "date": inv_date
            })
            
            db.commit()
            print(f"  SUCCESS: Created {move_name}")
        
        print("\n" + "="*50)
        print("Migration Complete!")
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
