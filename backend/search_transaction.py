import models
from database import SessionLocal
from modules.finance.accounting_models import AccountAccount, AccountMoveLine
from modules.crm.models import CRMContact

def search():
    db = SessionLocal()
    try:
        # Search for lines with amount 22800 in 205001
        res = db.query(AccountMoveLine, AccountAccount, CRMContact.name).join(
            AccountAccount, AccountMoveLine.account_id == AccountAccount.id
        ).outerjoin(
            CRMContact, AccountMoveLine.partner_id == CRMContact.id
        ).filter(
            AccountAccount.code == '205001',
            (AccountMoveLine.debit == 22800) | (AccountMoveLine.credit == 22800)
        ).all()
        
        print(f"Found {len(res)} matching lines:")
        for line, acc, partner_name in res:
            print(f"LINE:{line.id} | ACC_NAME:{acc.name} | PARTNER:{partner_name} | DB:{line.debit} | CR:{line.credit} | MOVE:{line.move_id}")
            
    finally:
        db.close()

if __name__ == "__main__":
    search()
