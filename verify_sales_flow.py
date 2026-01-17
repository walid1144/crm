
import requests
import uuid
import sys
import time

BASE_URL = "http://localhost:8000"

def test():
    print("Starting Sales Flow Verification...")
    
    # 1. Setup (Tenant, User, Login)
    tenant_name = f"Test Tenant S{uuid.uuid4()}"
    res = requests.post(f"{BASE_URL}/tenants/", json={"name": tenant_name, "plan": "basic"})
    if res.status_code != 200: sys.exit("Tenant failed")
    tenant_id = res.json()["id"]
    
    email = f"sales_{uuid.uuid4()}@example.com"
    password = "password123"
    res = requests.post(f"{BASE_URL}/register", json={"tenant_id": tenant_id, "email": email, "password": password})
    if res.status_code != 200: sys.exit("Register failed")

    res = requests.post(f"{BASE_URL}/token", data={"username": email, "password": password})
    if res.status_code != 200: sys.exit("Login failed")
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Setup Inventory
    print("Setting up inventory...")
    # Warehouse
    res = requests.post(f"{BASE_URL}/inventory/warehouses", json={"name": "WH01", "code": "WH", "address": "123"}, headers=headers)
    warehouse_id = res.json()["id"]
    
    # Product
    res = requests.post(f"{BASE_URL}/inventory/products", json={"name": "Selling Item", "sales_price": 100.0}, headers=headers)
    product_id = res.json()["id"]
    
    # Initial Stock (100 in)
    print("Adding initial stock (100 units)...")
    requests.post(f"{BASE_URL}/inventory/moves", json={
        "product_id": product_id,
        "warehouse_id": warehouse_id,
        "quantity": 100.0,
        "type": "in",
        "reference": "Init"
    }, headers=headers)
    
    # 3. Create Customer
    res = requests.post(f"{BASE_URL}/contacts/", json={"name": "Customer A", "email": "a@a.com", "status": "customer"}, headers=headers)
    customer_id = res.json()["id"]
    
    # 4. Create Sales Order
    print("Creating Sales Order (10 units)...")
    so_data = {
        "customer_id": customer_id,
        "lines": [{
            "product_id": product_id,
            "quantity": 10.0,
            "price_unit": 100.0,
            "description": "Item A"
        }]
    }
    res = requests.post(f"{BASE_URL}/sales/orders", json=so_data, headers=headers)
    if res.status_code != 200: sys.exit(f"Create SO failed: {res.text}")
    order_id = res.json()["id"]
    
    # 5. Confirm Sales Order
    print("Confirming Sales Order...")
    res = requests.put(f"{BASE_URL}/sales/orders/{order_id}/confirm", headers=headers)
    if res.status_code != 200: sys.exit(f"Confirm SO failed: {res.text}")
    print(f"Sales Order Confirmed: {res.json()['state']}")
    
    # 6. Verify Stock Deduction
    print("Verifying Stock...")
    res = requests.get(f"{BASE_URL}/inventory/products", headers=headers)
    products = res.json()
    target_prod = next((p for p in products if p["id"] == product_id), None)
    
    if target_prod:
        qty = target_prod["quantity_on_hand"]
        print(f"Final Quantity: {qty}")
        if qty == 90.0:
            print("SUCCESS: Stock deducted correctly (100 - 10 = 90)")
        else:
            print(f"FAILURE: Expected 90.0, got {qty}")
    else:
        print("FAILURE: Product not found")

if __name__ == "__main__":
    test()
