import psycopg2
import uuid

DB_CONFIG = {
    "dbname": "omnidb",
    "user": "user",
    "password": "password",
    "host": "localhost",
    "port": "5432"
}

def cleanup():
    conn = None
    try:
        print("Connecting to database...")
        conn = psycopg2.connect(**DB_CONFIG)
        conn.autocommit = True  # Try autocommit for TRUNCATE
        cur = conn.cursor()
        
        # 1. Verification Before
        cur.execute("SELECT count(*) FROM tenants")
        print(f"Before Count: {cur.fetchone()[0]}")
        
        # 2. Nuke everything
        print("💥 Wiping all data (TRUNCATE tenants CASCADE)...")
        cur.execute("TRUNCATE TABLE tenants RESTART IDENTITY CASCADE;")
        
        # 3. Create Fresh Tenant
        print("🌱 Creating fresh Tenant...")
        tenant_id = str(uuid.uuid4())
        cur.execute(
            "INSERT INTO tenants (id, name, plan) VALUES (%s, %s, %s)",
            (tenant_id, "OmniBusiness HQ", "enterprise")
        )
        
        # 4. Create Admin User
        print("👤 Creating Admin User...")
        user_id = str(uuid.uuid4())
        password_hash = "$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW" 
        
        cur.execute(
            """
            INSERT INTO users (id, email, hashed_password, is_active, tenant_id, role)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (user_id, "admin@omnibusiness.com", password_hash, True, tenant_id, "admin")
        )
        
        # 5. Verification After
        cur.execute("SELECT count(*) FROM tenants")
        new_count = cur.fetchone()[0]
        print(f"After Count: {new_count}")
        
        if new_count != 1:
            print("❌ CLEANUP FAILED! Count is not 1.")
        else:
            print("✅ Cleanup Complete!")
            print(f"New Tenant: OmniBusiness HQ ({tenant_id})")
            print(f"New User: admin@omnibusiness.com")
            print(f"Password: password")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        if conn: conn.close()

if __name__ == "__main__":
    cleanup()
