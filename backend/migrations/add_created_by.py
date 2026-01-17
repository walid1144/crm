"""
Database migration script to add created_by column to sales_orders table.
Run this once to add the new column.
"""
import psycopg2
import sys

# Database connection settings (matching docker-compose)
DB_CONFIG = {
    "dbname": "omnidb",
    "user": "user",
    "password": "password",
    "host": "localhost",  # Use localhost when running from host machine
    "port": "5432"
}

def run_migration():
    try:
        # Connect to database
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Check if column already exists
        cursor.execute("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'sales_orders' AND column_name = 'created_by'
        """)
        
        if cursor.fetchone():
            print("✓ Column 'created_by' already exists in sales_orders table.")
            return True
        
        # Add the column
        print("Adding 'created_by' column to sales_orders table...")
        cursor.execute("""
            ALTER TABLE sales_orders 
            ADD COLUMN created_by UUID REFERENCES users(id)
        """)
        
        conn.commit()
        print("✓ Migration successful! Column 'created_by' added to sales_orders table.")
        return True
        
    except psycopg2.OperationalError as e:
        print(f"✗ Database connection failed: {e}")
        print("\nMake sure:")
        print("  1. Docker containers are running (docker-compose up)")
        print("  2. PostgreSQL is accessible on localhost:5432")
        return False
        
    except Exception as e:
        print(f"✗ Migration failed: {e}")
        if conn:
            conn.rollback()
        return False
        
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

if __name__ == "__main__":
    success = run_migration()
    sys.exit(0 if success else 1)
