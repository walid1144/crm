
import requests
import uuid
import sys

BASE_URL = "http://localhost:8000"

def test():
    print("Starting HR Module Verification...")
    
    # 1. Setup (Tenant, User, Login)
    tenant_name = f"Test Tenant HR{uuid.uuid4()}"
    res = requests.post(f"{BASE_URL}/tenants/", json={"name": tenant_name, "plan": "basic"})
    if res.status_code != 200: sys.exit("Tenant failed")
    tenant_id = res.json()["id"]
    
    email = f"hr_{uuid.uuid4()}@example.com"
    password = "password123"
    res = requests.post(f"{BASE_URL}/register", json={"tenant_id": tenant_id, "email": email, "password": password})
    if res.status_code != 200: sys.exit("Register failed")

    res = requests.post(f"{BASE_URL}/token", data={"username": email, "password": password})
    if res.status_code != 200: sys.exit("Login failed")
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Create Department
    print("Creating Department...")
    dept_res = requests.post(f"{BASE_URL}/hr/departments", json={"name": "Engineering"}, headers=headers)
    if dept_res.status_code != 200: sys.exit(f"Create Department failed: {dept_res.text}")
    dept = dept_res.json()
    print(f"Department Created: {dept['name']}")
    
    # 3. Create Job Position
    print("Creating Job Position...")
    job_res = requests.post(f"{BASE_URL}/hr/jobs", json={"title": "Software Engineer", "department_id": dept["id"]}, headers=headers)
    if job_res.status_code != 200: sys.exit(f"Create Job failed: {job_res.text}")
    job = job_res.json()
    print(f"Job Created: {job['title']}")
    
    # 4. Create Employee
    print("Creating Employee...")
    emp_data = {
        "name": "Jane Doe",
        "email": "jane@company.com",
        "job_title": job["title"],
        "department_id": dept["id"],
        "job_id": job["id"]
    }
    emp_res = requests.post(f"{BASE_URL}/hr/employees", json=emp_data, headers=headers)
    if emp_res.status_code != 200: sys.exit(f"Create Employee failed: {emp_res.text}")
    emp = emp_res.json()
    print(f"Employee Created: {emp['name']}, Role: {emp['job_title']}")
    
    print("HR Module Verification Complete!")

if __name__ == "__main__":
    test()
