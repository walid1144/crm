
import requests
import uuid
import sys

BASE_URL = "http://localhost:8000"

def test():
    print("Starting Inventory Module Verification...")
    
    # 1. Create Tenant
    tenant_name = f"Test Tenant I{uuid.uuid4()}"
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
    email = f"inventory_{uuid.uuid4()}@example.com"
    password = "password123"
    res = requests.post(f"{BASE_URL}/register", json={"tenant_id": tenant_id, "email": email, "password": password})
    if res.status_code != 200: 
        print("Register failed", res.text)
        return

    # 3. Login
    res = requests.post(f"{BASE_URL}/token", data={"username": email, "password": password})
    if res.status_code != 200: 
        print("Login failed", res.text)
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 4. Create Warehouse
    print("Creating Warehouse...")
    res = requests.post(f"{BASE_URL}/inventory/warehouses", json={"name": "Main Warehouse", "code": "WH01", "address": "123 St"}, headers=headers)
    if res.status_code != 200:
        print("Failed to create warehouse:", res.text)
        return
    warehouse = res.json()
    warehouse_id = warehouse["id"]
    print(f"Warehouse Created: {warehouse_id}")
    
    # 5. Create Product
    print("Creating Product...")
    res = requests.post(f"{BASE_URL}/inventory/products", json={"name": "Stocked Item", "sales_price": 50.0, "cost_price": 30.0}, headers=headers)
    if res.status_code != 200:
        print("Failed to create product:", res.text)
        return
    product = res.json()
    product_id = product["id"]
    print(f"Product Created: {product_id}, Initial Qty: {product['quantity_on_hand']}")
    
    # 6. Create Stock Move (IN)
    print("Adding Stock...")
    move_data = {
        "product_id": product_id,
        "warehouse_id": warehouse_id,
        "quantity": 100.0,
        "type": "in",
        "reference": "Initial Stock"
    }
    res = requests.post(f"{BASE_URL}/inventory/moves", json=move_data, headers=headers)
    if res.status_code != 200:
        print("Failed to create stock move:", res.text)
        return
    print("Stock Move created.")
    
    # 7. Check Product Quantity
    print("Verifying Stock Level...")
    res = requests.get(f"{BASE_URL}/inventory/products", headers=headers)
    products = res.json()
    target_prod = next((p for p in products if p["id"] == product_id), None)
    
    if target_prod and target_prod["quantity_on_hand"] == 100.0:
        print("SUCCESS: Product quantity updated correctly to 100.0")
    else:
        print(f"FAILURE: Expected 100.0, got {target_prod['quantity_on_hand'] if target_prod else 'None'}")

    print("Inventory Module Verification Complete!")

if __name__ == "__main__":
    test()
