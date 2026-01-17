
import os
import sys
sys.path.insert(0, '/app')
os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://postgres:postgres@db:5432/omnibusiness'

from sqlalchemy import text
from database import get_db

db = next(get_db())

print("\n--- Checking Products ---")
prod_sql = text("SELECT id, name, cost_price FROM products")
prods = db.execute(prod_sql).fetchall()
for p in prods:
    print(f"Product: {p.name} (ID: {p.id}), Cost: {p.cost_price}")

print("\n--- Checking Sales Orders (SQL) ---")
sql = text("""
    SELECT so.id, so.state, so.created_at, p.name, l.quantity, p.cost_price 
    FROM sales_orders so
    JOIN sales_order_lines l ON so.id = l.order_id
    JOIN products p ON l.product_id = p.id
""")

results = db.execute(sql).fetchall()
for row in results:
    print(f"Order #{row[0]}, Status={row[1]}, Date={row[2]}")
    print(f"  - Product: {row[3]}, Qty: {row[4]}, Cost: {row[5]}")

print("\nDone!")
