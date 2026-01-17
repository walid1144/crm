"""Migration to add E-Invoicing columns to the invoices table"""
import os
import sys

sys.path.insert(0, '/app')

from database import engine
from sqlalchemy import text

def run_migration():
    print("Adding E-Invoicing columns to invoices table...")
    
    with engine.connect() as conn:
        # Add eta_uuid column
        try:
            conn.execute(text("""
                ALTER TABLE invoices 
                ADD COLUMN IF NOT EXISTS eta_uuid VARCHAR(100);
            """))
            conn.commit()
            print("  Added eta_uuid column")
        except Exception as e:
            print(f"  eta_uuid: {e}")
        
        # Add eta_status column
        try:
            conn.execute(text("""
                ALTER TABLE invoices 
                ADD COLUMN IF NOT EXISTS eta_status VARCHAR(20) DEFAULT 'pending';
            """))
            conn.commit()
            print("  Added eta_status column")
        except Exception as e:
            print(f"  eta_status: {e}")
        
        # Add exchange_rate column
        try:
            conn.execute(text("""
                ALTER TABLE invoices 
                ADD COLUMN IF NOT EXISTS exchange_rate DECIMAL(10, 6) DEFAULT 1.0;
            """))
            conn.commit()
            print("  Added exchange_rate column")
        except Exception as e:
            print(f"  exchange_rate: {e}")
    
    print("Migration complete!")

if __name__ == "__main__":
    run_migration()
