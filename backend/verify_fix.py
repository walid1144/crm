
import os
import sys
import datetime
sys.path.insert(0, '/app')
os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://postgres:postgres@db:5432/omnibusiness'

from database import get_db
from modules.inventory.models import Product
from modules.sales.models import SalesOrder, SalesOrderLine
from modules.core.models import User
from modules.reports.router import get_profit_loss

db = next(get_db())
user = db.query(User).first()

print("\n--- 1. Checking 'i phone 15' ---")
prod = db.query(Product).filter(Product.name == "i phone 15").first()
if not prod:
    print("Product 'i phone 15' not found!")
    sys.exit(1)

print(f"Product: {prod.name}, Cost: {prod.cost_price}")

print("\n--- 2. Creating Sales Order ---")
so = SalesOrder(
    tenant_id=user.tenant_id,
    created_by=user.id,
    state='sale', # Correct state for report
    payment_status='paid',
    created_at=datetime.datetime.now()
)
db.add(so)
db.commit()

line = SalesOrderLine(
    tenant_id=user.tenant_id,
    order_id=so.id,
    product_id=prod.id,
    quantity=2,
    price_unit=1200,
    subtotal=2400
)
db.add(line)
db.commit()
print(f"Created SO #{so.id} with 2 units of {prod.name}")

print("\n--- 3. Checking Profit & Loss ---")
report = get_profit_loss(date_from=None, date_to=None, current_user=user, db=db)
print(f"Total Expenses: {report.total_expenses}")
found_cogs = False
for exp in report.expense_breakdown:
    cat = exp.get('category') if isinstance(exp, dict) else exp.category
    amt = exp.get('amount') if isinstance(exp, dict) else exp.amount
    if cat == 'COGS':
        print(f"COGS: {amt}")
        expected = float(prod.cost_price) * 2
        # Use simple epsilon check or exact match since it's decimal/float
        if abs(amt - expected) < 0.01:
            print("SUCCESS: COGS matches (2 * Cost Price)")
            found_cogs = True
        else:
            print(f"FAILURE: COGS {amt} != Expected {expected}")

if not found_cogs:
    print("FAILURE: COGS category not found")

print("\nDone!")
