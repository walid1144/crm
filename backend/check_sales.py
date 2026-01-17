
import os
import sys
sys.path.insert(0, '/app')
os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://postgres:postgres@db:5432/omnibusiness'

from database import get_db
from modules.sales.models import SalesOrder, SalesOrderLine
from modules.inventory.models import Product

db = next(get_db())

print("\n--- Checking Sales Orders ---")
sales = db.query(SalesOrder).all()
for so in sales:
    print(f"Order #{so.id}: Status={so.status}, Date={so.created_at}")
    for line in so.lines:
        prod = db.query(Product).get(line.product_id)
        print(f"  - Product: {prod.name} (ID: {prod.id}), Qty: {line.quantity}, Cost: {prod.cost_price}")

print("\nDone!")
