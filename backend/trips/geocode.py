import requests

def geocode_location(location: str) -> dict:
    url = 'https://nominatim.openstreetmap.org/search'
    params = {'q': location, 'format': 'json', 'limit': 1}
    headers = {'User-Agent': 'eld-trip-planner'}
    
    response = requests.get(url, params=params, headers=headers)
    response.raise_for_status()
    
    data = response.json()
    if not data:
        raise ValueError(f"Could not geocode location: {location}")
    
    return {
        'lat': float(data[0]['lat']),
        'lng': float(data[0]['lon']),
        'display_name': data[0]['display_name'],
    }