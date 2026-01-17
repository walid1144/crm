import models
from database import SessionLocal
from modules.finance.accounting_models import AccountAccount, AccountMoveLine
from modules.crm.models import CRMContact
from decimal import Decimal

def reclassify():
    db = SessionLocal()
    try:
        # IDs confirmed from previous diagnostic steps
        vendor_id = '7b204b1d-9d33-4a57-b27b-2804d021c437'
        new_acc_id = 'bd5eff47-7243-41f3-ba8a-56fd99038f3d' # 205002 watch vendor
        
        # 1. Find the lines with 22800 in 205001
        lines = db.query(AccountMoveLine).join(
            AccountAccount, AccountMoveLine.account_id == AccountAccount.id
        ).filter(
            AccountAccount.code == '205001',
            (AccountMoveLine.debit == 22800) | (AccountMoveLine.credit == 22800)
        ).all()
        
        print(f"Moving {len(lines)} lines to 'watch vendor' account.")
        
        for line in lines:
            print(f"Updating line {line.id}: account_id -> {new_acc_id}, partner_id -> {vendor_id}")
            line.account_id = new_acc_id
            line.partner_id = vendor_id
            
        db.commit()
        print("Reclassification successful.")

    except Exception as e:
        print(f"Reclassification FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reclassify()
