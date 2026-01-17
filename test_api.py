"""Test the API via HTTP"""
import requests
import json
import sys

# First, login to get a token using form data (OAuth2PasswordRequestForm)
login_url = "http://localhost:8000/token"
login_data = {"username": "admin@omnibusiness.com", "password": "admin123"}

print("=== Logging in ===")
response = requests.post(login_url, data=login_data)
print(f"Login response: {response.status_code}")

if response.status_code != 200:
    print(f"Login failed: {response.text}")
    sys.exit(1)

token = response.json().get("access_token")
print(f"Token obtained: {token[:20]}...")

headers = {"Authorization": f"Bearer {token}"}

# Test each endpoint
endpoints = [
    "/reports/finance-summary",
    "/reports/profit-loss",
    "/reports/cash-flow",
    "/reports/accounts-receivable",
    "/reports/sales-summary",
    "/reports/inventory-summary",
]

for endpoint in endpoints:
    print(f"\n=== Testing {endpoint} ===")
    try:
        response = requests.get(f"http://localhost:8000{endpoint}", headers=headers)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)[:200]}...")
        else:
            print(f"Error: {response.text[:500]}")
    except Exception as e:
        print(f"Exception: {e}")

print("\nDone!")
