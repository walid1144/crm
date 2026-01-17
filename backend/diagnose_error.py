import sys
import traceback
from database import SessionLocal, engine
from sqlalchemy import text, inspect
from modules.finance import accounting_models
from uuid import uuid4
from datetime import date

def diagnose():
    db = SessionLocal()
    try:
        print("--- Basic Connectivity Check ---")
        try:
            with engine.connect() as conn:
                res = conn.execute(text("SELECT 1")).scalar()
                print(f"Connection OK: {res}")
        except Exception as e:
            print(f"Connection Failed: {e}")
            return

        print("\n--- Checking account_move Table ---")
        try:
            inspector = inspect(engine)
            columns = [c['name'] for c in inspector.get_columns('account_move')]
            print(f"account_move columns: {columns}")
            
            if 'payment_state' not in columns:
                print("MISSING: payment_state")
                with engine.connect() as conn:
                    print("Adding column...")
                    conn.execute(text("ALTER TABLE account_move ADD COLUMN payment_state VARCHAR(20) DEFAULT 'not_paid'"))
                    conn.commit()
                    print("Added.")
            else:
                print("FOUND: payment_state")
                
        except Exception as e:
            print(f"Inspection/Alter Failed: {e}")
            traceback.print_exc()

    finally:
        db.close()

if __name__ == "__main__":
    diagnose()
