from database import SessionLocal
from sqlalchemy import text

def verify():
    db = SessionLocal()
    with open("verification_results.txt", "w") as f:
        f.write("Listing ALL Inventory (105%) accounts and their balances across ALL tenants:\n")
        res = db.execute(text("""
            SELECT a.tenant_id, a.code, a.name, SUM(l.debit - l.credit) as balance 
            FROM account_account a 
            LEFT JOIN account_move_line l ON a.id = l.account_id 
            WHERE a.code LIKE '105%' 
            GROUP BY a.tenant_id, a.code, a.name
            HAVING SUM(l.debit - l.credit) > 0 OR SUM(l.debit - l.credit) < 0
        """)).fetchall()
        
        for r in res:
            f.write(f"Tenant: {r[0]} | Code: {r[1]} | Name: {r[2]} | Balance: {r[3]}\n")
    
    db.close()

if __name__ == "__main__":
    verify()
