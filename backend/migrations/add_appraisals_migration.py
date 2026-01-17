"""
Migration script to add HR Appraisals and Goals tables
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
        print("Starting migration: Adding HR Appraisals and Goals tables...")
        
        try:
            # Create hr_appraisals table
            print("  Creating hr_appraisals table...")
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS hr_appraisals (
                    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                    tenant_id UUID REFERENCES tenants(id),
                    employee_id UUID REFERENCES employees(id) NOT NULL,
                    manager_id UUID REFERENCES employees(id),
                    date_close DATE,
                    state VARCHAR DEFAULT 'new',
                    final_rating VARCHAR,
                    summary_note TEXT,
                    self_assessment TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """))
            conn.commit()
            
            # Create hr_appraisal_goals table
            print("  Creating hr_appraisal_goals table...")
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS hr_appraisal_goals (
                    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                    tenant_id UUID REFERENCES tenants(id),
                    employee_id UUID REFERENCES employees(id) NOT NULL,
                    manager_id UUID REFERENCES employees(id),
                    appraisal_id UUID REFERENCES hr_appraisals(id),
                    name VARCHAR NOT NULL,
                    deadline DATE,
                    progress INTEGER DEFAULT 0,
                    description TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            """))
            conn.commit()
            
            # Add check constraint for progress (0-100)
            print("  Adding progress constraint...")
            try:
                conn.execute(text("""
                    ALTER TABLE hr_appraisal_goals 
                    DROP CONSTRAINT IF EXISTS check_goal_progress;
                """))
                conn.commit()
            except Exception:
                pass
            
            conn.execute(text("""
                ALTER TABLE hr_appraisal_goals 
                ADD CONSTRAINT check_goal_progress 
                CHECK (progress >= 0 AND progress <= 100);
            """))
            conn.commit()
            
            # Add check constraint for appraisal state
            print("  Adding state constraint...")
            try:
                conn.execute(text("""
                    ALTER TABLE hr_appraisals 
                    DROP CONSTRAINT IF EXISTS check_appraisal_state;
                """))
                conn.commit()
            except Exception:
                pass
            
            conn.execute(text("""
                ALTER TABLE hr_appraisals 
                ADD CONSTRAINT check_appraisal_state 
                CHECK (state IN ('new', 'pending', 'done', 'cancelled'));
            """))
            conn.commit()
            
            # Add check constraint for rating
            print("  Adding rating constraint...")
            try:
                conn.execute(text("""
                    ALTER TABLE hr_appraisals 
                    DROP CONSTRAINT IF EXISTS check_appraisal_rating;
                """))
                conn.commit()
            except Exception:
                pass
            
            conn.execute(text("""
                ALTER TABLE hr_appraisals 
                ADD CONSTRAINT check_appraisal_rating 
                CHECK (final_rating IN ('1_star', '2_star', '3_star', '4_star', '5_star') OR final_rating IS NULL);
            """))
            conn.commit()
            
            print("✅ Migration completed successfully!")
            print("   - Created hr_appraisals table")
            print("   - Created hr_appraisal_goals table")
            print("   - Added validation constraints")
            
        except Exception as e:
            conn.rollback()
            print(f"❌ Migration failed: {e}")
            import traceback
            traceback.print_exc()
            raise

if __name__ == "__main__":
    run_migration()
