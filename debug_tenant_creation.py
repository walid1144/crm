import requests
import uuid

BASE_URL = "http://localhost:8000" # Hit backend directly

def test_create_tenant():
    name = f"TestCorp_{uuid.uuid4().hex[:8]}"
    print(f"Attempting to create tenant: {name}")
    
    # Try with trailing slash (matching codebase)
    url = f"{BASE_URL}/tenants/"
    payload = {"name": name, "plan": "basic"}
    
    try:
        resp = requests.post(url, json=payload)
        print(f"POST {url} -> Status: {resp.status_code}")
        if resp.status_code == 200:
            print("Success:", resp.json())
        else:
            print("Failed:", resp.text)
            with open("debug_response.txt", "w", encoding="utf-8") as f:
                f.write(resp.text)
            
            # If failed, try without slash
            url_no_slash = f"{BASE_URL}/tenants"
            print(f"Retrying without slash: {url_no_slash}")
            resp2 = requests.post(url_no_slash, json=payload)
            print(f"POST {url_no_slash} -> Status: {resp2.status_code}")
            if resp2.status_code == 200:
                print("Success (No Slash):", resp2.json())
            else:
                 print("Failed (No Slash):", resp2.text)

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_create_tenant()
