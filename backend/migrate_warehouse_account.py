from database import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        print("Adding account_id column to warehouses table...")
        try:
            conn.execute(text("ALTER TABLE warehouses ADD COLUMN account_id UUID REFERENCES account_account(id) ON DELETE SET NULL"))
            conn.commit()
            print("Successfully added account_id column.")
        except Exception as e:
            print(f"Error adding column (it might already exist): {e}")

if __name__ == "__main__":
    migrate()
