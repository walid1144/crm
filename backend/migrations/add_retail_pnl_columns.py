
import os
import sys
from sqlalchemy import create_engine, text

# Adjust path to find modules if needed
sys.path.insert(0, '/app')

DATABASE_URL = "postgresql://user:password@db:5432/omnidb"

def run_migration():
    engine = create_engine(DATABASE_URL)
    with engine.connect() as connection:
        # Add 'type' column to sales_orders if not exists
        try:
            connection.execute(text("ALTER TABLE sales_orders ADD COLUMN type VARCHAR DEFAULT 'sale'"))
            print("Added 'type' column to sales_orders.")
        except Exception as e:
            print(f"Skipping 'type' column (maybe exists): {e}")

        # Add 'discount' column to sales_order_lines if not exists
        try:
            connection.execute(text("ALTER TABLE sales_order_lines ADD COLUMN discount FLOAT DEFAULT 0.0"))
            print("Added 'discount' column to sales_order_lines.")
        except Exception as e:
            print(f"Skipping 'discount' column (maybe exists): {e}")
            
        connection.commit()

if __name__ == "__main__":
    run_migration()
