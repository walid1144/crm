import psycopg2
import uuid

# Database connection settings (matching docker-compose)
DB_CONFIG = {
    "dbname": "omnidb",
    "user": "user",
    "password": "password",
    "host": "localhost",  # Use localhost when running from host machine
    "port": "5432"
}

def seed_data():
    conn = None
    import sys
    sys.stdout = open("seed_output.txt", "w", encoding="utf-8")
    try:
        print("Connecting to database...")
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        # 1. Get ALL Tenants
        print("Fetching All Tenants...")
        cur.execute("SELECT id, name FROM tenants")
        tenants = cur.fetchall()
        
        if not tenants:
            print("No tenants found! Creating default tenant...")
            tenant_id = str(uuid.uuid4())
            cur.execute(
                "INSERT INTO tenants (id, name, plan) VALUES (%s, %s, %s)",
                (tenant_id, "Default Tenant", "basic")
            )
            conn.commit()
            tenants = [(tenant_id, "Default Tenant")]
            print(f"Created Default Tenant ({tenant_id})")

        for tenant in tenants:
            tenant_id = tenant[0]
            tenant_name = tenant[1]
            print(f"\n--- Seeding for Tenant: {tenant_name} ({tenant_id}) ---")

        # 2. Leave Types
            print("Seeding Leave Types...")
            leave_types = [
                ("Paid Time Off", "manager", "#3B82F6"),
                ("Sick Leave", "manager", "#EF4444"),
                ("Unpaid Leave", "manager_and_hr", "#6B7280"),
            ]
            
            for name, validation, color in leave_types:
                # Check exist
                cur.execute(
                    "SELECT id FROM hr_leave_types WHERE name = %s AND tenant_id = %s",
                    (name, tenant_id)
                )
                if not cur.fetchone():
                    item_id = str(uuid.uuid4())
                    cur.execute(
                        """
                        INSERT INTO hr_leave_types (id, tenant_id, name, validation_type, color, created_at)
                        VALUES (%s, %s, %s, %s, %s, NOW())
                        """,
                        (item_id, tenant_id, name, validation, color)
                    )
                    print(f"  + Created: {name}")
                else:
                    print(f"  - Exists: {name}")
            
            # 3. Salary Rules
            print("Seeding Salary Rules...")
            rules = [
                ("Basic Salary", "BASIC", 10, "basic", "contract.wage", "True"),
                ("Housing Allowance", "HRA", 20, "allowance", "contract.wage * 0.20", "True"),
                ("Transport Allowance", "TRA", 30, "allowance", "500", "True"),
                ("Gross Salary", "GROSS", 100, "gross", "categories.basic + categories.allowance", "True"),
                ("Social Security", "SOCSEC", 110, "deduction", "contract.wage * 0.05", "True"),
                ("Net Salary", "NET", 200, "net", "categories.gross - categories.deduction", "True")
            ]
            
            rule_ids = []
            for name, code, seq, cat, comp, cond in rules:
                cur.execute(
                    "SELECT id FROM hr_salary_rules WHERE code = %s AND tenant_id = %s",
                    (code, tenant_id)
                )
                res = cur.fetchone()
                if not res:
                    rule_id = str(uuid.uuid4())
                    cur.execute(
                        """
                        INSERT INTO hr_salary_rules (id, tenant_id, name, code, sequence, category, computation, condition, created_at)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, NOW())
                        """,
                        (rule_id, tenant_id, name, code, seq, cat, comp, cond)
                    )
                    rule_ids.append(rule_id)
                    print(f"  + Created Rule: {name}")
                else:
                    rule_ids.append(res[0])
                    print(f"  - Rule Exists: {name}")

            # 4. Salary Structure
            print("Seeding Salary Structure...")
            struct_name = "Standard Software Engineer"
            cur.execute(
                "SELECT id FROM hr_salary_structures WHERE name = %s AND tenant_id = %s",
                (struct_name, tenant_id)
            )
            res_struct = cur.fetchone()
            
            struct_id = None
            if not res_struct:
                struct_id = str(uuid.uuid4())
                cur.execute(
                    """
                    INSERT INTO hr_salary_structures (id, tenant_id, name, created_at)
                    VALUES (%s, %s, %s, NOW())
                    """,
                    (struct_id, tenant_id, struct_name)
                )
                print(f"  + Created Structure: {struct_name}")
                
                # Link rules
                for rid in rule_ids:
                    link_id = str(uuid.uuid4())
                    cur.execute(
                        """
                        INSERT INTO hr_structure_rules (id, structure_id, rule_id)
                        VALUES (%s, %s, %s)
                        """,
                        (link_id, struct_id, rid)
                    )
                print("  + Linked rules")
            else:
                print("  - Structure Exists")
            
            conn.commit()
        print("✅ Seeding Complete!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        if conn:
            conn.rollback()
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    seed_data()
