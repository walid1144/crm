import models
from database import SessionLocal
from modules.finance.accounting_models import AccountAccount, AccountMoveLine
from modules.crm.models import CRMContact
from sqlalchemy import text

def investigate():
    db = SessionLocal()
    try:
        acc_205001 = db.query(AccountAccount).filter(AccountAccount.code == '205001').all()
        for acc in acc_205001:
            print(f"\nAccount: {acc.id} | {acc.code} | {acc.name}")
            lines = db.query(AccountMoveLine).filter(AccountMoveLine.account_id == acc.id).all()
            for line in lines:
                partner_name = db.query(CRMContact.name).filter(CRMContact.id == line.partner_id).scalar() if line.partner_id else "NONE"
                print(f"  Line: {line.id} | Move: {line.move_id} | Partner: {partner_name} ({line.partner_id}) | DB: {line.debit} | CR: {line.credit} | Name: {line.name} | Date: {line.date}")

    finally:
        db.close()

if __name__ == "__main__":
    investigate()
