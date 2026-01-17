"""
Verification script for CRM Enhancements (Tasks, Appointments, Activity)
and Reports Module
"""
import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000"

def get_token():
    """Login and get auth token"""
    response = requests.post(
        f"{BASE_URL}/token",
        data={"username": "admin@omnibusiness.com", "password": "password"}
    )
    if response.status_code == 200:
        return response.json()["access_token"]
    print(f"Login failed: {response.text}")
    return None

def test_crm_tasks(token, contact_id):
    """Test CRM Tasks CRUD"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n=== Testing CRM Tasks ===")
    
    # Create a task
    task_data = {
        "title": "Follow up call",
        "description": "Call to discuss proposal",
        "due_date": (datetime.utcnow() + timedelta(days=1)).isoformat(),
        "priority": "high"
    }
    response = requests.post(
        f"{BASE_URL}/contacts/{contact_id}/tasks",
        headers=headers,
        json=task_data
    )
    if response.status_code == 200:
        task = response.json()
        print(f"✅ Created task: {task['title']} (ID: {task['id'][:8]}...)")
        
        # Update task (mark as completed)
        update_response = requests.put(
            f"{BASE_URL}/contacts/{contact_id}/tasks/{task['id']}",
            headers=headers,
            json={"is_completed": True}
        )
        if update_response.status_code == 200:
            print(f"✅ Updated task: marked as completed")
        else:
            print(f"❌ Failed to update task: {update_response.text}")
            
        # Get all tasks
        get_response = requests.get(
            f"{BASE_URL}/contacts/{contact_id}/tasks",
            headers=headers
        )
        if get_response.status_code == 200:
            tasks = get_response.json()
            print(f"✅ Fetched {len(tasks)} task(s)")
        else:
            print(f"❌ Failed to fetch tasks: {get_response.text}")
            
        return task['id']
    else:
        print(f"❌ Failed to create task: {response.text}")
        return None

def test_crm_appointments(token, contact_id):
    """Test CRM Appointments CRUD"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n=== Testing CRM Appointments ===")
    
    # Create an appointment
    apt_data = {
        "title": "Product Demo",
        "description": "Show new features",
        "start_time": (datetime.utcnow() + timedelta(days=2)).isoformat(),
        "end_time": (datetime.utcnow() + timedelta(days=2, hours=1)).isoformat(),
        "location": "Virtual - Zoom"
    }
    response = requests.post(
        f"{BASE_URL}/contacts/{contact_id}/appointments",
        headers=headers,
        json=apt_data
    )
    if response.status_code == 200:
        apt = response.json()
        print(f"✅ Created appointment: {apt['title']} (ID: {apt['id'][:8]}...)")
        
        # Get all appointments
        get_response = requests.get(
            f"{BASE_URL}/contacts/{contact_id}/appointments",
            headers=headers
        )
        if get_response.status_code == 200:
            appointments = get_response.json()
            print(f"✅ Fetched {len(appointments)} appointment(s)")
        else:
            print(f"❌ Failed to fetch appointments: {get_response.text}")
            
        return apt['id']
    else:
        print(f"❌ Failed to create appointment: {response.text}")
        return None

def test_activity_timeline(token, contact_id):
    """Test Activity Timeline endpoint"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n=== Testing Activity Timeline ===")
    
    response = requests.get(
        f"{BASE_URL}/contacts/{contact_id}/activity",
        headers=headers
    )
    if response.status_code == 200:
        activities = response.json()
        print(f"✅ Fetched {len(activities)} activity items")
        for act in activities[:3]:
            print(f"   - [{act['type']}] {act['title']}")
    else:
        print(f"❌ Failed to fetch activity: {response.text}")

def test_reports(token):
    """Test Reports Module endpoints"""
    headers = {"Authorization": f"Bearer {token}"}
    
    print("\n=== Testing Reports Module ===")
    
    # Sales Summary
    response = requests.get(f"{BASE_URL}/reports/sales-summary", headers=headers)
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Sales Summary: ${data['total_revenue']:.2f} revenue, {data['total_orders']} orders")
    else:
        print(f"❌ Sales Summary failed: {response.text}")
    
    # Finance Summary
    response = requests.get(f"{BASE_URL}/reports/finance-summary", headers=headers)
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Finance Summary: ${data['net_profit']:.2f} net profit, {data['pending_invoices']} pending invoices")
    else:
        print(f"❌ Finance Summary failed: {response.text}")
    
    # Inventory Summary
    response = requests.get(f"{BASE_URL}/reports/inventory-summary", headers=headers)
    if response.status_code == 200:
        data = response.json()
        print(f"✅ Inventory Summary: {data['total_products']} products, ${data['total_stock_value']:.2f} stock value")
    else:
        print(f"❌ Inventory Summary failed: {response.text}")
    
    # CRM Summary
    response = requests.get(f"{BASE_URL}/reports/crm-summary", headers=headers)
    if response.status_code == 200:
        data = response.json()
        print(f"✅ CRM Summary: {data['total_contacts']} contacts, {data['tasks_pending']} pending tasks")
    else:
        print(f"❌ CRM Summary failed: {response.text}")

def get_or_create_contact(token):
    """Get first contact or create one for testing"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Try to get existing contacts
    response = requests.get(f"{BASE_URL}/contacts/", headers=headers)
    if response.status_code == 200:
        contacts = response.json()
        if contacts:
            return contacts[0]['id']
    
    # Create a test contact
    contact_data = {
        "name": "Test Contact",
        "email": "test@example.com",
        "phone": "+1234567890",
        "status": "lead"
    }
    response = requests.post(f"{BASE_URL}/contacts/", headers=headers, json=contact_data)
    if response.status_code == 200:
        return response.json()['id']
    
    print(f"Could not get or create contact: {response.text}")
    return None

def main():
    print("=" * 50)
    print("OmniBusiness - Feature Verification")
    print("=" * 50)
    
    token = get_token()
    if not token:
        print("❌ Could not authenticate. Make sure the backend is running and credentials are correct.")
        return
    
    print("✅ Authenticated successfully")
    
    # Get or create a contact for testing
    contact_id = get_or_create_contact(token)
    if not contact_id:
        print("❌ Could not get or create a contact for testing")
        return
    
    print(f"Using contact ID: {contact_id[:8]}...")
    
    # Run tests
    test_crm_tasks(token, contact_id)
    test_crm_appointments(token, contact_id)
    test_activity_timeline(token, contact_id)
    test_reports(token)
    
    print("\n" + "=" * 50)
    print("Verification Complete!")
    print("=" * 50)

if __name__ == "__main__":
    main()
