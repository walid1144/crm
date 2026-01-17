
import time
from database import SessionLocal
import models
from modules.finance.accounting_models import AccountMove, AccountMoveLine, AccountAccount
from modules.crm.models import CRMContact

def inspect_ledger():
    db = SessionLocal()
    with open("ledger_dump.txt", "w") as f:
        f.write(f"Dump Time: {time.ctime()}\n")
        try:
            vendor_name = "watch vendor"
            partner = db.query(CRMContact).filter(CRMContact.name == vendor_name).first()
            if not partner:
                f.write(f"Vendor {vendor_name} not found\n")
                return

            f.write(f"Transactions for {vendor_name} ({partner.id}):\n")
            lines = db.query(AccountMoveLine).filter(AccountMoveLine.partner_id == partner.id).all()
            for line in lines:
                move = line.move
                acc = db.query(AccountAccount).filter(AccountAccount.id == line.account_id).first()
                f.write(f"{move.date} | {move.ref} | Acc: {acc.code} | D: {line.debit} | C: {line.credit} | ID: {move.id}\n")
                
        finally:
            db.close()

if __name__ == "__main__":
    inspect_ledger()
