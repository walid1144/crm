"""
Verification script for contact type segmentation feature
Tests the backend and frontend changes
"""
import requests
import json

API_URL = "http://localhost:8000/api"

def test_contact_type_feature():
    print("=" * 60)
    print("CONTACT TYPE SEGMENTATION - VERIFICATION TEST")
    print("=" * 60)
    
    # Step 1: Login
    print("\n1. Logging in...")
    login_data = {
        "username": "admin@demo.com",
        "password": "admin123"
    }
    response = requests.post(
        f"{API_URL}/token",
        data=login_data,
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    
    if response.status_code != 200:
        print(f"   ❌ Login failed: {response.status_code}")
        print(f"   Response: {response.text}")
        return
    
    token = response.json()["access_token"]
    print("   ✅ Login successful")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Step 2: Create a customer contact
    print("\n2. Creating a customer contact...")
    customer_data = {
        "name": "John Customer",
        "email": "john.customer@test.com",
        "phone": "+1234567890",
        "contact_type": "customer",
        "tags": "vip,premium"
    }
    response = requests.post(
        f"{API_URL}/contacts/",
        json=customer_data,
        headers=headers
    )
    
    if response.status_code == 200:
        customer = response.json()
        print(f"   ✅ Customer created: {customer['name']} (Type: {customer.get('contact_type', 'N/A')})")
    else:
        print(f"   ❌ Failed to create customer: {response.status_code}")
        print(f"   Response: {response.text}")
    
    # Step 3: Create a vendor contact
    print("\n3. Creating a vendor contact...")
    vendor_data = {
        "name": "ABC Vendor Inc",
        "email": "contact@abcvendor.com",
        "phone": "+0987654321",
        "contact_type": "vendor",
        "tags": "supplier,trusted"
    }
    response = requests.post(
        f"{API_URL}/contacts/",
        json=vendor_data,
        headers=headers
    )
    
    if response.status_code == 200:
        vendor = response.json()
        print(f"   ✅ Vendor created: {vendor['name']} (Type: {vendor.get('contact_type', 'N/A')})")
    else:
        print(f"   ❌ Failed to create vendor: {response.status_code}")
        print(f"   Response: {response.text}")
    
    # Step 4: Fetch all contacts
    print("\n4. Fetching all contacts...")
    response = requests.get(f"{API_URL}/contacts/", headers=headers)
    
    if response.status_code == 200:
        all_contacts = response.json()
        print(f"   ✅ Total contacts: {len(all_contacts)}")
        for contact in all_contacts:
            print(f"      - {contact['name']}: {contact.get('contact_type', 'unknown')}")
    else:
        print(f"   ❌ Failed to fetch contacts: {response.status_code}")
    
    # Step 5: Filter customers only
    print("\n5. Fetching customers only...")
    response = requests.get(f"{API_URL}/contacts/?contact_type=customer", headers=headers)
    
    if response.status_code == 200:
        customers = response.json()
        print(f"   ✅ Found {len(customers)} customer(s)")
        for contact in customers:
            print(f"      - {contact['name']}")
    else:
        print(f"   ❌ Failed to fetch customers: {response.status_code}")
    
    # Step 6: Filter vendors only
    print("\n6. Fetching vendors only...")
    response = requests.get(f"{API_URL}/contacts/?contact_type=vendor", headers=headers)
    
    if response.status_code == 200:
        vendors = response.json()
        print(f"   ✅ Found {len(vendors)} vendor(s)")
        for contact in vendors:
            print(f"      - {contact['name']}")
    else:
        print(f"   ❌ Failed to fetch vendors: {response.status_code}")
    
    print("\n" + "=" * 60)
    print("VERIFICATION COMPLETE!")
    print("=" * 60)
    print("\nNext steps:")
    print("1. Run the database migration:")
    print("   docker-compose exec backend python migrations/add_contact_type_migration.py")
    print("\n2. Restart the backend:")
    print("   docker-compose restart backend")
    print("\n3. Open http://localhost:3000 and test the UI tabs")
    print("=" * 60)

if __name__ == "__main__":
    try:
        test_contact_type_feature()
    except requests.exceptions.ConnectionError:
        print("\n❌ Cannot connect to the API.")
        print("   Make sure the backend is running on http://localhost:8000")
        print("   Run: docker-compose up -d")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
