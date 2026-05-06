import os
import requests

ORS_API_KEY = os.getenv('ORS_API_KEY')

def get_route(start: dict, pickup: dict, end: dict) -> dict:
    url = 'https://api.openrouteservice.org/v2/directions/driving-car'
    
    body = {
        'coordinates': [
            [start['lng'], start['lat']],
            [pickup['lng'], pickup['lat']],
            [end['lng'], end['lat']],
        ]
    }
    
    headers = {
        'Authorization': ORS_API_KEY,
        'Content-Type': 'application/json',
    }
    
    response = requests.post(url, json=body, headers=headers)
    response.raise_for_status()
    return response.json()