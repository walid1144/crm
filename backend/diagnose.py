"""Test calling the reports directly"""
import os
import sys
import traceback as tb

sys.path.insert(0, '/app')

from database import get_db
from modules.core.models import User
from modules.reports import router as reports_router

db = next(get_db())
user = db.query(User).first()

output = []
output.append(f"User: {user.email}")
output.append(f"Tenant ID: {user.tenant_id}")

output.append("\n=== Testing get_finance_summary ===")
try:
    result = reports_router.get_finance_summary(
        date_from=None,
        date_to=None,
        current_user=user,
        db=db
    )
    output.append(f"SUCCESS! Total income: {result.total_income}")
except Exception as e:
    output.append(f"ERROR: {type(e).__name__}: {e}")
    output.append(tb.format_exc())

output.append("\n=== Testing get_profit_loss ===")
try:
    result = reports_router.get_profit_loss(
        date_from=None,
        date_to=None,
        current_user=user,
        db=db
    )
    output.append(f"SUCCESS! Net profit: {result.net_profit}")
except Exception as e:
    output.append(f"ERROR: {type(e).__name__}: {e}")
    output.append(tb.format_exc())
    
output.append("\n=== Testing get_cash_flow ===")
try:
    result = reports_router.get_cash_flow(
        current_user=user,
        db=db
    )
    output.append(f"SUCCESS! Net cash flow: {result.net_cash_flow}")
except Exception as e:
    output.append(f"ERROR: {type(e).__name__}: {e}")
    output.append(tb.format_exc())

output.append("\n=== Testing get_accounts_receivable ===")
try:
    result = reports_router.get_accounts_receivable(
        current_user=user,
        db=db
    )
    output.append(f"SUCCESS! Total receivable: {result.total_receivable}")
except Exception as e:
    output.append(f"ERROR: {type(e).__name__}: {e}")
    output.append(tb.format_exc())

output.append("\nDone!")

# Write to file
with open('/app/test_output.txt', 'w') as f:
    f.write('\n'.join(output))

print("Output saved to /app/test_output.txt")
