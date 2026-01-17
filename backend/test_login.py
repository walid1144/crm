import requests

response = requests.post(
    'http://localhost:8000/token',
    data={'username': 'assa@wer.com', 'password': '123456'},
    headers={'Content-Type': 'application/x-www-form-urlencoded'},
    timeout=10
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")
