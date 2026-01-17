import sys
import os
from sqlalchemy import text

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import engine

def debug_pl():
    with engine.connect() as conn:
        print("--- Checking Account Moves ---")
        moves = conn.execute(text("SELECT id, name, state, date, move_type, amount_total FROM account_move")).fetchall()
        for m in moves:
            print(f"Move: {m.name}, State: {m.state}, Date: {m.date}, Type: {m.move_type}, Amount: {m.amount_total}")

        print("\n--- Checking Account Codes used in Moves ---")
        lines = conn.execute(text("""
            SELECT aa.code, aa.name, SUM(aml.credit - aml.debit) as balance 
            FROM account_move_line aml 
            JOIN account_account aa ON aml.account_id = aa.id 
            JOIN account_move am ON aml.move_id = am.id
            GROUP BY aa.code, aa.name
        """)).fetchall()
        for l in lines:
            print(f"Account: {l.code} - {l.name}, Balance: {l.balance}")

if __name__ == "__main__":
    debug_pl()
