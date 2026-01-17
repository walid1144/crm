"""Simple test to run the reports"""
import os
import sys
sys.path.insert(0, '/app')

os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://postgres:postgres@db:5432/omnibusiness'

from sqlalchemy.orm import Session
from database import get_db, engine
from modules.core.models import User

# Create a mock database session
db = next(get_db())

# Get a test user
user = db.query(User).first()
if not user:
    print("No users found")
    sys.exit(1)

print(f"Testing with user: {user.email}, tenant_id: {user.tenant_id}")

# Test importing all needed items
print("\n--- Testing Imports ---")
try:
    from modules.reports.router import get_finance_summary, get_profit_loss, get_cash_flow, get_accounts_receivable
    print("All imports successful!")
except Exception as e:
    print(f"Import ERROR: {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# Test Finance Summary
print("\n--- Testing Finance Summary ---")
try:
    from modules.reports import schemas as report_schemas
    from modules.finance.models import ERPTransaction, Invoice
    from modules.sales.models import SalesOrder
    from modules.purchase.models import PurchaseOrder
    
    # Just run a simple query
    tx = db.query(ERPTransaction).filter(ERPTransaction.tenant_id == user.tenant_id).first()
    if tx:
        print(f"Sample ERPTransaction: amount={tx.amount}, date={tx.date}")
    else:
        print("No ERPTransactions found")
    
    inv = db.query(Invoice).filter(Invoice.tenant_id == user.tenant_id).first()
    if inv:
        print(f"Sample Invoice: total_amount={inv.total_amount}, created_at={inv.created_at}")
    else:
        print("No Invoices found")
    
    so = db.query(SalesOrder).filter(SalesOrder.tenant_id == user.tenant_id).first()
    if so:
        print(f"Sample SalesOrder: amount_total={so.amount_total}, created_at={so.created_at}")
    else:
        print("No SalesOrders found")
    
    po = db.query(PurchaseOrder).filter(PurchaseOrder.tenant_id == user.tenant_id).first()
    if po:
        print(f"Sample PurchaseOrder: amount_total={po.amount_total}, created_at={po.created_at}")
    else:
        print("No PurchaseOrders found")
        
except Exception as e:
    print(f"ERROR: {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()

print("\n--- Testing Finance Router ---")
try:
    result = get_finance_summary(date_from=None, date_to=None, current_user=user, db=db)
    print(f"Finance Summary: total_income={result.total_income}, net_profit={result.net_profit}")
except Exception as e:
    print(f"ERROR: {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()

print("\n--- Testing Profit & Loss ---")
try:
    result = get_profit_loss(date_from=None, date_to=None, current_user=user, db=db)
    print(f"Profit & Loss: total_income={result.total_income}, total_expenses={result.total_expenses}, net_profit={result.net_profit}")
    print("Expense Breakdown:")
    for expense in result.expense_breakdown:
        # Pydantic models might return dicts or objects depending on config in tests, catch both
        if isinstance(expense, dict):
             print(f" - {expense.get('category')}: {expense.get('amount')}")
        else:
             print(f" - {expense.category}: {expense.amount}")
except Exception as e:
    print(f"ERROR: {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()

print("\nDone!")
