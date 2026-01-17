import psycopg2

DB_CONFIG = {
    "dbname": "omnidb",
    "user": "user",
    "password": "password",
    "host": "localhost",
    "port": "5432"
}

def run():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        with open("tenant_report.txt", "w") as f:
            f.write("USERS:\n")
            cur.execute("SELECT id, email, tenant_id FROM users")
            for u in cur.fetchall():
                f.write(f"{u[1]} -> {u[2]}\n")
                
            f.write("\nTENANTS:\n")
            cur.execute("SELECT id, name FROM tenants")
            for t in cur.fetchall():
                f.write(f"{t[1]} -> {t[0]}\n")
                
            f.write("\nLEAVE DATA:\n")
            cur.execute("SELECT tenant_id, count(*) FROM hr_leave_types GROUP BY tenant_id")
            for d in cur.fetchall():
                f.write(f"Tenant {d[0]}: {d[1]} records\n")
                
        print("Done")
    except Exception as e:
        print(e)
    finally:
        if 'conn' in locals() and conn: conn.close()

if __name__ == "__main__":
    run()
