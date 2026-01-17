
import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'backend'))

# Redirect stdout to file
f = open('debug_report_out.txt', 'w', encoding='utf-8')
sys.stdout = f

from sqlalchemy.orm import Session
from sqlalchemy import func
from modules.finance.accounting_crud import get_partner_ledger, get_general_ledger, get_account
from modules.finance.accounting_models import AccountMove, AccountMoveLine, AccountAccount
from database import SessionLocal
from uuid import UUID
from datetime import date

def debug_ledger():
    db = SessionLocal()
    
    # Find IDs dynamically
    from modules.crm.models import CRMContact
    v = db.query(CRMContact).filter(CRMContact.name.ilike('%watch%')).first()
    if not v:
        print("Vendor 'watch' not found")
        return
    
    tenant_id = v.tenant_id
    partner_id = v.id
    
    print(f"Tenant ID: {tenant_id}")
    print(f"Partner ID: {partner_id}")
    
    print("--- DEBUG PARTNER LEDGER ---")
    report = get_partner_ledger(db, tenant_id, partner_id, date(2025, 1, 1), date(2025, 12, 31))
    print(f"Partner: {report.partner_name}")
    print(f"Opening: {report.opening_balance}")
    for l in report.lines:
        print(f"Line: {l.description} | D: {l.debit} | C: {l.credit} | Bal: {l.balance}")
    print(f"Closing: {report.closing_balance}")

    print("\n--- DEBUG GENERAL LEDGER (CASH) ---")
    # Find a cash account
    cash_acc = db.query(AccountAccount).filter(AccountAccount.tenant_id == tenant_id, AccountAccount.code == '108001').first()
    if cash_acc:
        report = get_general_ledger(db, tenant_id, cash_acc.id, date(2025, 1, 1), date(2025, 12, 31))
        print(f"Account: {report.account_name} ({report.account_code})")
        print(f"Opening: {report.opening_balance}")
        for l in report.lines:
            print(f"Line: {l.label} | D: {l.debit} | C: {l.credit} | Bal: {l.cumulative_balance}")
        print(f"Closing: {report.closing_balance}")
    else:
        print("Cash account not found")

    print("\n--- DEBUG GENERAL LEDGER (PAYABLE) ---")
    payable_acc = db.query(AccountAccount).filter(AccountAccount.tenant_id == tenant_id, AccountAccount.code == '205001').first()
    if payable_acc:
        report = get_general_ledger(db, tenant_id, payable_acc.id, date(2025, 1, 1), date(2025, 12, 31))
        print(f"Account: {report.account_name} ({report.account_code})")
        print(f"Opening: {report.opening_balance}")
        for l in report.lines:
            print(f"Line: {l.label} | D: {l.debit} | C: {l.credit} | Bal: {l.cumulative_balance}")
        print(f"Closing: {report.closing_balance}")

if __name__ == "__main__":
    debug_ledger()
