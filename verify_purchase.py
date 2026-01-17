
import requests
import uuid
import sys

BASE_URL = "http://localhost:8000"

def test():
    print("Starting Purchase Module Verification...")
    
    # 1. Create Tenant
    tenant_name = f"Test Tenant P{uuid.uuid4()}"
    print(f"Creating tenant: {tenant_name}")
    try:
        res = requests.post(f"{BASE_URL}/tenants/", json={"name": tenant_name, "plan": "basic"})
    except Exception as e:
        print(f"Connection error: {e}")
        return

    if res.status_code != 200:
        print("Failed to create tenant:", res.text)
        return
    tenant = res.json()
    tenant_id = tenant["id"]
    
    # 2. Register Admin
    email = f"purchase_{uuid.uuid4()}@example.com"
    password = "password123"
    print(f"Registering user: {email}")
    res = requests.post(f"{BASE_URL}/register", json={"tenant_id": tenant_id, "email": email, "password": password})
    if res.status_code != 200: 
        print("Register failed", res.text)
        return

    # 3. Login
    print("Logging in...")
    res = requests.post(f"{BASE_URL}/token", data={"username": email, "password": password})
    if res.status_code != 200: 
        print("Login failed", res.text)
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 4. Create Vendor (Contact)
    print("Creating Vendor...")
    res = requests.post(f"{BASE_URL}/contacts/", json={"name": "Test Vendor", "email": "vendor@example.com", "status": "vendor"}, headers=headers)
    if res.status_code != 200:
        print("Failed to create vendor:", res.text)
        return
    vendor_id = res.json()["id"]
    
    # 5. Create Product (Inventory)
    print("Creating Product...")
    res = requests.post(f"{BASE_URL}/inventory/products", json={"name": "Widget", "sales_price": 20.0, "cost_price": 10.0}, headers=headers)
    if res.status_code != 200:
        print("Failed to create product:", res.text)
        return
    product_id = res.json()["id"]
    
    # 6. Create Purchase Order
    print("Creating Purchase Order...")
    po_data = {
        "vendor_id": vendor_id,
        "lines": [{
            "product_id": product_id,
            "quantity": 10,
            "price_unit": 10.0
        }]
    }
    res = requests.post(f"{BASE_URL}/purchase/orders", json=po_data, headers=headers)
    if res.status_code != 200:
        print("Failed to create Purchase Order:", res.text)
        return
    po = res.json()
    print(f"PO Created: {po['id']}, State: {po['state']}")
    
    # 7. Confirm Order
    print("Confirming Order...")
    res = requests.put(f"{BASE_URL}/purchase/orders/{po['id']}/confirm", headers=headers)
    if res.status_code != 200:
        print("Failed to confirm PO:", res.text)
        return
    po = res.json()
    print(f"PO Confirmed: {po['state']}")
    
    # 8. List Orders
    print("Listing Orders...")
    res = requests.get(f"{BASE_URL}/purchase/orders", headers=headers)
    orders = res.json()
    print(f"Found {len(orders)} orders.")
    
    print("Purchase Module Verification Complete!")

if __name__ == "__main__":
    test()
