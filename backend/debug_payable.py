import models
from database import SessionLocal
from modules.finance.accounting_models import AccountAccount, AccountMoveLine
from modules.crm.models import CRMContact
from sqlalchemy import text

def debug():
    db = SessionLocal()
    try:
        # 1. Accounts
        old_acc = db.query(AccountAccount).filter(AccountAccount.code == '205001').first()
        new_acc = db.query(AccountAccount).filter(AccountAccount.code == '205002').first()
        
        print(f"Old Account (205001): {old_acc.id if old_acc else 'NOT FOUND'}")
        print(f"New Account (205002): {new_acc.id if new_acc else 'NOT FOUND'}")
        
        if not old_acc or not new_acc:
            return

        # 2. Find Vendor "watch vendor"
        vendor = db.query(CRMContact).filter(CRMContact.name == 'watch vendor').first()
        print(f"Vendor 'watch vendor': {vendor.id if vendor else 'NOT FOUND'}")
        
        # 3. List entries in 205001
        lines = db.query(AccountMoveLine).filter(AccountMoveLine.account_id == old_acc.id).all()
        print(f"Found {len(lines)} lines in 205001")
        
        total_debit = 0
        total_credit = 0
        for line in lines:
            print(f"  Line ID: {line.id} | Partner: {line.partner_id} | Debit: {line.debit} | Credit: {line.credit}")
            total_debit += line.debit or 0
            total_credit += line.credit or 0
            
        print(f"Total Debit: {total_debit} | Total Credit: {total_credit} | Net: {total_credit - total_debit}")

    finally:
        db.close()

if __name__ == "__main__":
    debug()
