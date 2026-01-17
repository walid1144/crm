from database import SessionLocal
from sqlalchemy import text
import pprint

def check():
    db = SessionLocal()
    try:
        res = db.execute(text('SELECT count(*) FROM account_account')).fetchone()
        print(f"Total accounts: {res[0]}")
        
        # Check for critical NULLs
        null_codes = db.execute(text('SELECT count(*) FROM account_account WHERE code IS NULL')).fetchone()
        null_names = db.execute(text('SELECT count(*) FROM account_account WHERE name IS NULL')).fetchone()
        null_types = db.execute(text('SELECT count(*) FROM account_account WHERE account_type IS NULL')).fetchone()
        null_tenants = db.execute(text('SELECT count(*) FROM account_account WHERE tenant_id IS NULL')).fetchone()
        null_dates = db.execute(text('SELECT count(*) FROM account_account WHERE created_at IS NULL')).fetchone()
        
        print(f"NULL Codes: {null_codes[0]}")
        print(f"NULL Names: {null_names[0]}")
        print(f"NULL Types: {null_types[0]}")
        print(f"NULL Tenants: {null_tenants[0]}")
        print(f"NULL CreatedAt: {null_dates[0]}")
        
        # Check for account_type values
        types = db.execute(text('SELECT account_type, count(*) FROM account_account GROUP BY account_type')).fetchall()
        print("\nAccount Types distribution:")
        for t in types:
            print(f"  {t[0]}: {t[1]}")
            
        # Check a few samples
        samples = db.execute(text('SELECT code, name, account_type FROM account_account LIMIT 5')).fetchall()
        print("\nSamples:")
        for s in samples:
            print(f"  {s[0]} | {s[1]} | {s[2]}")

    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

def check_loops():
    db = SessionLocal()
    try:
        res = db.execute(text('SELECT id, parent_id, code FROM account_account')).fetchall()
        adj = {str(r[0]): str(r[1]) if r[1] else None for r in res}
        codes = {str(r[0]): r[2] for r in res}
        
        loops = []
        for start_id in adj:
            curr = start_id
            seen = {curr}
            path = [codes[curr]]
            while adj.get(curr):
                curr = adj[curr]
                if curr in seen:
                    loops.append(" -> ".join(path + [codes[curr]]))
                    break
                seen.add(curr)
                path.append(codes[curr])
        
        if loops:
            print("\nHIERARCHY LOOPS FOUND:")
            for l in loops:
                print(f"  {l}")
        else:
            print("\nNo hierarchy loops found.")
            
    except Exception as e:
        print(f"Loop check error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check()
    check_loops()
