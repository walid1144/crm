"""Check Product Cost and Sales Orders"""
import os
import sys
sys.path.insert(0, '/app')

from database import get_db
from modules.inventory.models import Product
from modules.sales.models import SalesOrder, SalesOrderLine

db = next(get_db())

print("=== PRODUCTS ===")
products = db.query(Product).all()
for p in products:
    print(f"Product: {p.name} (Code: {p.code})")
    print(f"  Sales Price: {p.sales_price}")
    print(f"  Cost Price: {p.cost_price}")
    print(f"  Qty on Hand: {p.quantity_on_hand}")

print("\n=== SALES ORDERS ===")
orders = db.query(SalesOrder).all()
for o in orders:
    print(f"Order: {o.name} (State: {o.state})")
    print(f"  Total: {o.amount_total}")
    print(f"  Created At: {o.created_at}")
    for line in o.lines:
        print(f"    - {line.product.name}: Qty {line.quantity}")

print("\n=== COGS CALCULATION TEST ===")
cogs = 0.0
sale_lines = db.query(SalesOrderLine).join(SalesOrder).join(Product).filter(
    SalesOrder.state == 'sale'
).all()

print(f"Found {len(sale_lines)} sold line items:")
for line in sale_lines:
    line_cogs = float(line.quantity or 0) * float(line.product.cost_price or 0)
    print(f"  - {line.product.name}: {line.quantity} * {line.product.cost_price} = {line_cogs}")
    cogs += line_cogs

print(f"\nTotal Calculated COGS: {cogs}")
