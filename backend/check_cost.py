"""Check Product Cost Only"""
import os
import sys
sys.path.insert(0, '/app')

from database import get_db
from modules.inventory.models import Product

db = next(get_db())

print("=== PRODUCTS ===")
products = db.query(Product).all()
for p in products:
    print(f"Product: {p.name}")
    print(f"  Cost Price: {p.cost_price}")
