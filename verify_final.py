import psycopg2

DB_CONFIG = {
    "dbname": "omnidb",
    "user": "user",
    "password": "password",
    "host": "localhost",
    "port": "5432"
}

def check():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        print("--- ALL LEAVE TYPES ---")
        cur.execute("SELECT name, tenant_id FROM hr_leave_types")
        rows = cur.fetchall()
        for r in rows:
            print(f"'{r[0]}' -> {r[1]}")
        
        print(f"\nTotal: {len(rows)}")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        if 'conn' in locals() and conn: conn.close()

if __name__ == "__main__":
    check()
