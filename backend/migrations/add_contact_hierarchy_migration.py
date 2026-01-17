"""
Migration script to add contact hierarchy columns to crm_contacts table
Adds: is_company, parent_id, job_title, company_name, tax_id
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
        print("Starting migration: Adding contact hierarchy columns to crm_contacts...")
        
        try:
            # Add is_company column
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS is_company BOOLEAN DEFAULT FALSE;
            """))
            conn.commit()
            print("  ✅ Added is_company column")
            
            # Add parent_id column (self-referencing foreign key)
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES crm_contacts(id);
            """))
            conn.commit()
            print("  ✅ Added parent_id column")
            
            # Add job_title column
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS job_title VARCHAR;
            """))
            conn.commit()
            print("  ✅ Added job_title column")
            
            # Add company_name column
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS company_name VARCHAR;
            """))
            conn.commit()
            print("  ✅ Added company_name column")
            
            # Add tax_id column
            conn.execute(text("""
                ALTER TABLE crm_contacts 
                ADD COLUMN IF NOT EXISTS tax_id VARCHAR(20);
            """))
            conn.commit()
            print("  ✅ Added tax_id column")
            
            print("\n✅ Migration completed successfully!")
            print("   - Added is_company (BOOLEAN)")
            print("   - Added parent_id (UUID FK)")
            print("   - Added job_title (VARCHAR)")
            print("   - Added company_name (VARCHAR)")
            print("   - Added tax_id (VARCHAR(20))")
            
        except Exception as e:
            conn.rollback()
            print(f"❌ Migration failed: {e}")
            import traceback
            traceback.print_exc()
            raise

if __name__ == "__main__":
    run_migration()
