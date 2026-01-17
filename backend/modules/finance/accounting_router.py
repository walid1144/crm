"""
Accounting API Router
Endpoints for Chart of Accounts, Taxes, Journals, Journal Entries, and Reports
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.orm import Session
from database import get_db
from modules.auth.dependencies import get_current_user
from modules.core.models import User
from datetime import date
from uuid import UUID

from . import accounting_crud as crud
from . import accounting_schemas as schemas

router = APIRouter(prefix="/accounting", tags=["Accounting"])


# ========== Chart of Accounts ==========

@router.get("/accounts/", response_model=List[schemas.AccountResponse])
def list_accounts(
    account_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all accounts, optionally filtered by type"""
    return crud.get_accounts(db, current_user.tenant_id, account_type)


@router.get("/accounts/tree/", response_model=List[schemas.AccountTreeResponse])
def get_account_tree(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get accounts as hierarchical tree for Chart of Accounts view"""
    return crud.get_account_tree(db, current_user.tenant_id)


@router.get("/accounts/{account_id}", response_model=schemas.AccountResponse)
def get_account(
    account_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific account by ID"""
    account = crud.get_account(db, current_user.tenant_id, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    return account


@router.post("/accounts/", response_model=schemas.AccountResponse)
def create_account(
    account: schemas.AccountCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new account in the Chart of Accounts"""
    # Check for duplicate code
    existing = crud.get_account_by_code(db, current_user.tenant_id, account.code)
    if existing:
        raise HTTPException(status_code=400, detail=f"Account code {account.code} already exists")
    return crud.create_account(db, current_user.tenant_id, account)


@router.put("/accounts/{account_id}", response_model=schemas.AccountResponse)
def update_account(
    account_id: UUID,
    account: schemas.AccountUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing account"""
    updated = crud.update_account(db, current_user.tenant_id, account_id, account)
    if not updated:
        raise HTTPException(status_code=404, detail="Account not found")
    return updated


# ========== Taxes ==========

@router.get("/taxes/", response_model=List[schemas.TaxResponse])
def list_taxes(
    type_tax_use: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all taxes, optionally filtered by usage type"""
    return crud.get_taxes(db, current_user.tenant_id, type_tax_use)


@router.get("/taxes/{tax_id}", response_model=schemas.TaxResponse)
def get_tax(
    tax_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific tax by ID"""
    tax = crud.get_tax(db, current_user.tenant_id, tax_id)
    if not tax:
        raise HTTPException(status_code=404, detail="Tax not found")
    return tax


@router.post("/taxes/", response_model=schemas.TaxResponse)
def create_tax(
    tax: schemas.TaxCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new tax rule"""
    return crud.create_tax(db, current_user.tenant_id, tax)


@router.put("/taxes/{tax_id}", response_model=schemas.TaxResponse)
def update_tax(
    tax_id: UUID,
    tax: schemas.TaxUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update an existing tax rule"""
    updated = crud.update_tax(db, current_user.tenant_id, tax_id, tax)
    if not updated:
        raise HTTPException(status_code=404, detail="Tax not found")
    return updated


@router.post("/taxes/calculate/")
def calculate_taxes(
    base_amount: float = Query(..., description="Base amount before tax"),
    tax_ids: List[UUID] = Query([], description="List of tax IDs to apply"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Calculate taxes on an amount (supports Table Tax with include_base_amount)"""
    return crud.calculate_taxes(db, current_user.tenant_id, base_amount, tax_ids)


# ========== Journals ==========

@router.get("/journals/", response_model=List[schemas.JournalResponse])
def list_journals(
    journal_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all journals"""
    return crud.get_journals(db, current_user.tenant_id, journal_type)


@router.post("/journals/", response_model=schemas.JournalResponse)
def create_journal(
    journal: schemas.JournalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new journal"""
    return crud.create_journal(db, current_user.tenant_id, journal)


# ========== Journal Entries (Moves) ==========

@router.get("/moves/", response_model=List[schemas.MoveResponse])
def list_moves(
    state: Optional[str] = None,
    move_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all journal entries"""
    return crud.get_moves(db, current_user.tenant_id, state, move_type)


@router.get("/moves/{move_id}", response_model=schemas.MoveResponse)
def get_move(
    move_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific journal entry"""
    move = crud.get_move(db, current_user.tenant_id, move_id)
    if not move:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return move


@router.post("/moves/", response_model=schemas.MoveResponse)
def create_move(
    move: schemas.MoveCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new journal entry"""
    return crud.create_move(db, current_user.tenant_id, move)


@router.post("/moves/{move_id}/post", response_model=schemas.MoveResponse)
def post_move(
    move_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Post a journal entry (make it official)"""
    try:
        move = crud.post_move(db, current_user.tenant_id, move_id)
        if not move:
            raise HTTPException(status_code=404, detail="Journal entry not found")
        return move
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/moves/{move_id}/cancel", response_model=schemas.MoveResponse)
def cancel_move(
    move_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cancel a journal entry"""
    move = crud.cancel_move(db, current_user.tenant_id, move_id)
    if not move:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    return move


# ========== Payments ==========

@router.get("/payments/", response_model=List[schemas.PaymentResponse])
def list_payments(
    payment_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all payments"""
    return crud.get_payments(db, current_user.tenant_id, payment_type)


@router.post("/payments/", response_model=schemas.PaymentResponse)
def create_payment(
    payment: schemas.PaymentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new payment"""
    try:
        return crud.create_payment(db, current_user.tenant_id, payment)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ========== Reports ==========

@router.get("/reports/balance-sheet", response_model=schemas.BalanceSheetReport)
def get_balance_sheet(
    as_of_date: date = Query(..., description="Balance sheet date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate Balance Sheet (Mizaniya) report"""
    return crud.get_balance_sheet(db, current_user.tenant_id, as_of_date)


@router.get("/reports/profit-loss", response_model=schemas.ProfitLossReport)
def get_profit_loss(
    from_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    to_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate Profit & Loss (Qa'imat al-Dakhl) report"""
    return crud.get_profit_loss(db, current_user.tenant_id, from_date, to_date)


@router.get("/reports/trial-balance", response_model=schemas.TrialBalanceReport)
def get_trial_balance(
    from_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    to_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate Trial Balance (Mizan Moraga'a) report"""
    return crud.get_trial_balance(db, current_user.tenant_id, from_date, to_date)


@router.get("/reports/partner-ledger/{partner_id}", response_model=schemas.PartnerLedgerReport)
def get_partner_ledger(
    partner_id: UUID,
    from_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    to_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate Partner Ledger (Statement of Account) report"""
    return crud.get_partner_ledger(db, current_user.tenant_id, partner_id, from_date, to_date)


@router.get("/reports/tax-report", response_model=schemas.TaxReport)
def get_tax_report(
    from_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    to_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate Tax Report (Form 10 - Namozag 10)"""
    return crud.get_tax_report(db, current_user.tenant_id, from_date, to_date)


@router.get("/reports/general-ledger/{account_id}", response_model=schemas.GeneralLedgerReport)
def get_general_ledger(
    account_id: UUID,
    from_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    to_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate General Ledger (Hissab Ustaz) report for a specific account"""
    try:
        return crud.get_general_ledger(db, current_user.tenant_id, account_id, from_date, to_date)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


# ========== Seed Data ==========

@router.post("/seed/egypt-coa/")
def seed_egypt_chart_of_accounts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Seed Egyptian standard Chart of Accounts"""
    return crud.seed_coa(db, current_user.tenant_id)


@router.post("/seed/egypt-taxes/")
def seed_egypt_taxes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Seed Egyptian standard tax rules"""
    tenant_id = current_user.tenant_id
    
    # Check if already seeded
    existing = crud.get_taxes(db, tenant_id)
    if existing:
        return {"message": "Taxes already exist", "count": len(existing)}
    
    taxes = [
        # VAT
        {"name": "VAT 14%", "name_ar": "ضريبة القيمة المضافة 14%", "amount": 14.0, "type_tax_use": "sale", "sequence": 10},
        {"name": "VAT 14% (Purchase)", "name_ar": "ضريبة القيمة المضافة 14% (مشتريات)", "amount": 14.0, "type_tax_use": "purchase", "sequence": 10},
        {"name": "VAT 0% (Export)", "name_ar": "ضريبة القيمة المضافة 0% (صادرات)", "amount": 0.0, "type_tax_use": "sale", "sequence": 10},
        {"name": "VAT Exempt", "name_ar": "معفى من الضريبة", "amount": 0.0, "type_tax_use": "none", "sequence": 10},
        
        # WHT (Negative = deducted from payment)
        {"name": "WHT 1% (Services)", "name_ar": "خصم 1% (خدمات)", "amount": -1.0, "type_tax_use": "purchase", "sequence": 20},
        {"name": "WHT 3% (Consultancy)", "name_ar": "خصم 3% (استشارات)", "amount": -3.0, "type_tax_use": "purchase", "sequence": 20},
        
        # Table Tax (applied before VAT)
        {"name": "Table Tax 5%", "name_ar": "ضريبة الجدول 5%", "amount": 5.0, "type_tax_use": "sale", "sequence": 5, "include_base_amount": True},
    ]
    
    for tax_data in taxes:
        tax = schemas.TaxCreate(**tax_data)
        crud.create_tax(db, tenant_id, tax)
    
    return {"message": "Egyptian tax rules created", "count": len(taxes)}


@router.post("/seed/journals/")
def seed_journals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Seed standard journals with default accounts"""
    tenant_id = current_user.tenant_id
    
    existing = crud.get_journals(db, tenant_id)
    if existing:
        return {"message": "Journals already exist", "count": len(existing)}
    
    # Mapping of journal code to account code
    journal_configs = [
        {"name": "Sales Journal", "name_ar": "يومية المبيعات", "code": "SAL", "journal_type": "sale"},
        {"name": "Purchase Journal", "name_ar": "يومية المشتريات", "code": "PUR", "journal_type": "purchase"},
        {"name": "Bank Journal", "name_ar": "يومية البنك", "code": "BNK", "journal_type": "bank", "acc_code": "108002", "acc_name": "Bank - EGP", "acc_type": "liquidity"},
        {"name": "Cash Journal", "name_ar": "يومية الخزينة", "code": "CSH", "journal_type": "cash", "acc_code": "108001", "acc_name": "Cash on Hand", "acc_type": "liquidity"},
        {"name": "Miscellaneous", "name_ar": "يومية متنوعة", "code": "MISC", "journal_type": "general"},
    ]
    
    count = 0
    for config in journal_configs:
        acc_id = None
        if "acc_code" in config:
            # Ensure the linked account exists
            acc = crud.ensure_default_account(db, tenant_id, config["acc_code"], config["acc_name"], config["acc_type"])
            acc_id = acc.id
            
        journal_data = {
            "name": config["name"],
            "name_ar": config["name_ar"],
            "code": config["code"],
            "journal_type": config["journal_type"],
            "default_debit_account_id": acc_id,
            "default_credit_account_id": acc_id
        }
        
        journal = schemas.JournalCreate(**journal_data)
        crud.create_journal(db, tenant_id, journal)
        count += 1
    
    return {"message": "Journals created and linked", "count": count}
