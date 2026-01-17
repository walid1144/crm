"""
Migration script to add contact_type column to crm_contacts table
"""
import os
import sys
from pathlib import Path

# Add parent directory to path to import database
sys.path.append(str(Path(__file__).parent.parent))

from sqlalchemy import create_engine, text
from database import SQLALCHEMY_DATABASE_URL

def run_migration():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    
    with engine.connect() as conn:
        print("Starting migration: Adding contact_type column to crm_contacts...")
        
        try:
            # Add contact_type column with default value
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS contact_type VARCHAR DEFAULT 'customer';
            """))
            conn.commit()
            
            # Update existing records to have 'customer' as default
            conn.execute(text("""
                UPDATE crm_contacts 
                SET contact_type = 'customer' 
                WHERE contact_type IS NULL;
            """))
            conn.commit()
            
            # Try to drop existing constraint if it exists
            try:
                conn.execute(text("""
                    ALTER TABLE crm_contacts 
                    DROP CONSTRAINT IF EXISTS check_contact_type;
                """))
                conn.commit()
            except Exception:
                pass  # Constraint might not exist
            
            # Add check constraint for valid values
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD CONSTRAINT check_contact_type 
                CHECK (contact_type IN ('customer', 'vendor'));
            """))
            conn.commit()
            
            print("✅ Migration completed successfully!")
            print("   - Added contact_type column")
            print("   - Set default value to 'customer' for existing records")
            print("   - Added CHECK constraint for valid values")
            
        except Exception as e:
            conn.rollback()
            print(f"❌ Migration failed: {e}")
            import traceback
            traceback.print_exc()
            raise

if __name__ == "__main__":
    run_migration()
