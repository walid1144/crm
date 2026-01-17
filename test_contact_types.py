"""
Quick test to verify contact creation with contact_type works
"""
import requests

API_URL = "http://localhost:8000/api"

# Login
print("Logging in...")
response = requests.post(
    f"{API_URL}/token",
    data={"username": "admin@demo.com", "password": "admin123"},
    headers={"Content-Type": "application/x-www-form-urlencoded"}
)

if response.status_code != 200:
    print(f"❌ Login failed: {response.text}")
    exit(1)

token = response.json()["access_token"]
print("✅ Login successful\n")

headers = {"Authorization": f"Bearer {token}"}

# Test 1: Create a customer
print("Test 1: Creating a customer contact...")
customer_data = {
    "name": "Test Customer",
    "email": "test.customer@example.com",
    "phone": "+1234567890",
    "contact_type": "customer"
}

response = requests.post(f"{API_URL}/contacts/", json=customer_data, headers=headers)
print(f"Status: {response.status_code}")

if response.status_code == 200:
    contact = response.json()
    print(f"✅ Customer created successfully!")
    print(f"   Name: {contact['name']}")
    print(f"   Type: {contact.get('contact_type', 'N/A')}")
else:
    print(f"❌ Failed: {response.text}")

print("\n" + "="*50 + "\n")

# Test 2: Create a vendor
print("Test 2: Creating a vendor contact...")
vendor_data = {
    "name": "Test Vendor Inc",
    "email": "test.vendor@example.com",
    "phone": "+0987654321",
    "contact_type": "vendor"
}

response = requests.post(f"{API_URL}/contacts/", json=vendor_data, headers=headers)
print(f"Status: {response.status_code}")

if response.status_code == 200:
    contact = response.json()
    print(f"✅ Vendor created successfully!")
    print(f"   Name: {contact['name']}")
    print(f"   Type: {contact.get('contact_type', 'N/A')}")
else:
    print(f"❌ Failed: {response.text}")

print("\n" + "="*50 + "\n")

# Test 3: Filter by type
print("Test 3: Fetching customers only...")
response = requests.get(f"{API_URL}/contacts/?contact_type=customer", headers=headers)
if response.status_code == 200:
    customers = response.json()
    print(f"✅ Found {len(customers)} customer(s)")
else:
    print(f"❌ Failed: {response.text}")

print("\nTest 4: Fetching vendors only...")
response = requests.get(f"{API_URL}/contacts/?contact_type=vendor", headers=headers)
if response.status_code == 200:
    vendors = response.json()
    print(f"✅ Found {len(vendors)} vendor(s)")
else:
    print(f"❌ Failed: {response.text}")

print("\n" + "="*50)
print("All tests completed! ✅")
print("="*50)
