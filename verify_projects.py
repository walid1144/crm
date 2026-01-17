
import requests
import uuid
import sys

BASE_URL = "http://localhost:8000"

def test():
    print("Starting Projects Module Verification...")
    
    # 1. Setup (Tenant, User, Login)
    tenant_name = f"Test Tenant P{uuid.uuid4()}"
    res = requests.post(f"{BASE_URL}/tenants/", json={"name": tenant_name, "plan": "basic"})
    if res.status_code != 200: sys.exit("Tenant failed")
    tenant_id = res.json()["id"]
    
    email = f"projects_{uuid.uuid4()}@example.com"
    password = "password123"
    res = requests.post(f"{BASE_URL}/register", json={"tenant_id": tenant_id, "email": email, "password": password})
    if res.status_code != 200: sys.exit("Register failed")

    res = requests.post(f"{BASE_URL}/token", data={"username": email, "password": password})
    if res.status_code != 200: sys.exit("Login failed")
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Create Project
    print("Creating Project...")
    res = requests.post(f"{BASE_URL}/projects/", json={"name": "New Website", "description": "Overhaul"}, headers=headers)
    if res.status_code != 200: sys.exit(f"Create Project failed: {res.text}")
    project = res.json()
    project_id = project["id"]
    print(f"Project Created: {project_id}")
    
    # 3. Create Stages
    print("Creating Stages...")
    s1 = requests.post(f"{BASE_URL}/projects/stages", json={"project_id": project_id, "name": "To Do", "sequence": 0}, headers=headers).json()
    s2 = requests.post(f"{BASE_URL}/projects/stages", json={"project_id": project_id, "name": "Done", "sequence": 1}, headers=headers).json()
    
    # 4. Create Task
    print("Creating Task...")
    task_data = {
        "project_id": project_id,
        "stage_id": s1["id"],
        "title": "Design Mockups",
        "description": "Figma"
    }
    res = requests.post(f"{BASE_URL}/projects/tasks", json=task_data, headers=headers)
    if res.status_code != 200: sys.exit(f"Create Task failed: {res.text}")
    task = res.json()
    print(f"Task Created in Stage {s1['name']}")
    
    # 5. Move Task (Kanban)
    print("Moving Task...")
    res = requests.put(f"{BASE_URL}/projects/tasks/{task['id']}", json={"stage_id": s2["id"]}, headers=headers)
    if res.status_code != 200: sys.exit(f"Move Task failed: {res.text}")
    updated_task = res.json()
    
    if updated_task["stage_id"] == s2["id"]:
        print(f"SUCCESS: Task moved to Stage {s2['name']}")
    else:
        print(f"FAILURE: Task stage is {updated_task['stage_id']}")

    print("Projects Module Verification Complete!")

if __name__ == "__main__":
    test()
