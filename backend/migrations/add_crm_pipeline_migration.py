"""
Migration: Add CRM Pipeline (Stages & Leads) + Contact Hierarchy
- Creates crm_stage table for pipeline stages
- Creates crm_lead table for opportunities/leads
- Adds contact hierarchy fields to crm_contacts
- Adds activity fields to crm_tasks
- Creates default stages: New, Qualified, Proposition, Won, Lost
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import text
from database import engine, SessionLocal

def run_migration():
    db = SessionLocal()
    try:
        print("Starting CRM Pipeline migration...\n")
        
        # 1. Create crm_stage table
        print("1. Creating crm_stage table...")
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS crm_stage (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                tenant_id UUID REFERENCES tenants(id),
                name VARCHAR NOT NULL,
                sequence INTEGER DEFAULT 10,
                fold BOOLEAN DEFAULT FALSE,
                probability INTEGER DEFAULT 0,
                is_won BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        db.commit()
        print("   ✅ crm_stage table created")
        
        # 2. Create crm_lead table
        print("2. Creating crm_lead table...")
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS crm_lead (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                tenant_id UUID REFERENCES tenants(id),
                name VARCHAR NOT NULL,
                partner_id UUID REFERENCES crm_contacts(id),
                user_id UUID REFERENCES users(id),
                stage_id UUID REFERENCES crm_stage(id),
                expected_revenue FLOAT DEFAULT 0.0,
                probability INTEGER DEFAULT 0,
                type VARCHAR DEFAULT 'opportunity',
                next_activity_id UUID REFERENCES crm_tasks(id),
                lost_reason VARCHAR,
                source VARCHAR,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        db.commit()
        print("   ✅ crm_lead table created")
        
        # 3. Add contact hierarchy fields to crm_contacts
        print("3. Adding contact hierarchy fields to crm_contacts...")
        try:
            db.execute(text("ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS is_company BOOLEAN DEFAULT FALSE;"))
            db.execute(text("ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES crm_contacts(id);"))
            db.execute(text("ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS job_title VARCHAR;"))
            db.execute(text("ALTER TABLE crm_contacts ADD COLUMN IF NOT EXISTS company_name VARCHAR;"))
            db.commit()
            print("   ✅ Contact hierarchy fields added")
        except Exception as e:
            print(f"   ⚠️  Some fields may already exist: {e}")
            db.rollback()
        
        # 4. Add activity fields to crm_tasks
        print("4. Adding activity fields to crm_tasks...")
        try:
            db.execute(text("ALTER TABLE crm_tasks ADD COLUMN IF NOT EXISTS activity_type VARCHAR DEFAULT 'todo';"))
            db.execute(text("ALTER TABLE crm_tasks ADD COLUMN IF NOT EXISTS lead_id UUID REFERENCES crm_lead(id) ON DELETE CASCADE;"))
            db.commit()
            print("   ✅ Activity fields added")
        except Exception as e:
            print(f"   ⚠️  Some fields may already exist: {e}")
            db.rollback()
        
        # 5. Add CHECK constraints
        print("5. Adding validation constraints...")
        try:
            # Probability constraints
            db.execute(text("""
                DO $$ BEGIN
                    ALTER TABLE crm_stage ADD CONSTRAINT check_stage_probability 
                    CHECK (probability >= 0 AND probability <= 100);
                EXCEPTION WHEN duplicate_object THEN NULL;
                END $$;
            """))
            
            db.execute(text("""
                DO $$ BEGIN
                    ALTER TABLE crm_lead ADD CONSTRAINT check_lead_probability 
                    CHECK (probability >= 0 AND probability <= 100);
                EXCEPTION WHEN duplicate_object THEN NULL;
                END $$;
            """))
            
            # Type constraints
            db.execute(text("""
                DO $$ BEGIN
                    ALTER TABLE crm_lead ADD CONSTRAINT check_lead_type 
                    CHECK (type IN ('lead', 'opportunity'));
                EXCEPTION WHEN duplicate_object THEN NULL;
                END $$;
            """))
            
            db.execute(text("""
                DO $$ BEGIN
                    ALTER TABLE crm_tasks ADD CONSTRAINT check_activity_type 
                    CHECK (activity_type IN ('call', 'email', 'meeting', 'todo'));
                EXCEPTION WHEN duplicate_object THEN NULL;
                END $$;
            """))
            
            db.commit()
            print("   ✅ Validation constraints added")
        except Exception as e:
            print(f"   ⚠️  Some constraints may already exist: {e}")
            db.rollback()
        
        # 6. Create default stages for all tenants
        print("6. Creating default pipeline stages...")
        
        # Get all tenants
        result = db.execute(text("SELECT id FROM tenants;"))
        tenants = result.fetchall()
        
        default_stages = [
            {"name": "New", "sequence": 1, "probability": 10, "is_won": False},
            {"name": "Qualified", "sequence": 2, "probability": 25, "is_won": False},
            {"name": "Proposition", "sequence": 3, "probability": 50, "is_won": False},
            {"name": "Won", "sequence": 4, "probability": 100, "is_won": True},
            {"name": "Lost", "sequence": 5, "probability": 0, "is_won": False, "fold": True}
        ]
        
        for tenant in tenants:
            tenant_id = tenant[0]
            
            # Check if stages already exist for this tenant
            existing = db.execute(text(
                "SELECT COUNT(*) FROM crm_stage WHERE tenant_id = :tenant_id"
            ), {"tenant_id": tenant_id}).fetchone()[0]
            
            if existing == 0:
                for stage in default_stages:
                    db.execute(text("""
                        INSERT INTO crm_stage (tenant_id, name, sequence, probability, is_won, fold)
                        VALUES (:tenant_id, :name, :sequence, :probability, :is_won, :fold)
                    """), {
                        "tenant_id": tenant_id,
                        "name": stage["name"],
                        "sequence": stage["sequence"],
                        "probability": stage["probability"],
                        "is_won": stage["is_won"],
                        "fold": stage.get("fold", False)
                    })
                print(f"   ✅ Created default stages for tenant {tenant_id}")
        
        db.commit()
        print("\n✅ Migration completed successfully!")
        print("\nSummary:")
        print("  - crm_stage table created")
        print("  - crm_lead table created")
        print("  - Contact hierarchy fields added (is_company, parent_id, job_title, company_name)")
        print("  - Activity type fields added (activity_type, lead_id)")
        print("  - Default pipeline stages created for all tenants")
        print("  - Validation constraints added")
        
    except Exception as e:
        print(f"\n❌ Migration failed: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    run_migration()
