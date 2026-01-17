
import requests
import uuid
import sys

BASE_URL = "http://localhost:8000"

def test():
    print("Starting Finance Module Verification...")
    
    # 1. Create Tenant
    tenant_name = f"Test Tenant {uuid.uuid4()}"
    print(f"Creating tenant: {tenant_name}")
    try:
        res = requests.post(f"{BASE_URL}/tenants/", json={"name": tenant_name, "plan": "basic"})
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to backend at http://localhost:8000")
        sys.exit(1)
        
    if res.status_code != 200:
        print("Failed to create tenant:", res.text)
        return
    tenant = res.json()
    tenant_id = tenant["id"]
    print("Tenant ID:", tenant_id)

    # 2. Register Admin
    email = f"admin_{uuid.uuid4()}@example.com"
    password = "password123"
    print(f"Registering user: {email}")
    res = requests.post(f"{BASE_URL}/register", json={
        "tenant_id": tenant_id,
        "email": email,
        "password": password
    })
    if res.status_code != 200:
        print("Failed to register:", res.text)
        return

    # 3. Login
    print("Logging in...")
    res = requests.post(f"{BASE_URL}/token", data={
        "username": email,
        "password": password
    })
    if res.status_code != 200:
        print("Login failed:", res.text)
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Logged in.")

    # 4. Create Contact
    print("Creating contact...")
    res = requests.post(f"{BASE_URL}/contacts/", json={
        "name": "Test Client",
        "email": "client@example.com",
        "status": "customer"
    }, headers=headers)

    if res.status_code != 200:
        print("Failed to create contact:", res.text)
        return
    contact = res.json()
    contact_id = contact["id"]
    print("Contact ID:", contact_id)

    # 5. Create Invoice
    print("Creating Invoice...")
    invoice_data = {
        "contact_id": contact_id,
        "items": [
            {
                "description": "Consulting Services",
                "quantity": 10,
                "unit_price": 100.0
            }
        ]
    }
    res = requests.post(f"{BASE_URL}/invoices/", json=invoice_data, headers=headers)
    if res.status_code != 200:
        print("Failed to create invoice:", res.text)
        return
    invoice = res.json()
    print(f"Invoice Created: {invoice['id']}, Total: {invoice['total_amount']}")

    # 6. List Invoices
    print("Listing Invoices...")
    res = requests.get(f"{BASE_URL}/invoices/", headers=headers)
    invoices = res.json()
    print(f"Found {len(invoices)} invoices.")

    # 7. Create Transaction
    print("Creating Transaction...")
    txn_data = {
        "amount": 500.0,
        "type": "expense",
        "description": "Office Supplies"
    }
    res = requests.post(f"{BASE_URL}/transactions/", json=txn_data, headers=headers)
    if res.status_code != 200:
        print("Failed to create transaction:", res.text)
        return
    print("Transaction created.")

    # 8. List Transactions
    print("Listing Transactions...")
    res = requests.get(f"{BASE_URL}/transactions/", headers=headers)
    txns = res.json()
    print(f"Found {len(txns)} transactions.")
    print("Finance Module Verification Complete!")

if __name__ == "__main__":
    try:
        test()
    except ImportError:
        print("Requests library not found. Please install requests.")
    except Exception as e:
        print(f"Error: {e}")
