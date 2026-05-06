from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Trip
from .serializers import TripSerializer
from .geocode import geocode_location
from .services import get_route
from logs.hos import generate_logs


@api_view(['POST'])
def create_trip(request):
    try:
        current_location = request.data['current_location']
        pickup_location = request.data['pickup_location']
        dropoff_location = request.data['dropoff_location']
        cycle_used_hours = float(request.data['cycle_used_hours'])

        current_geo = geocode_location(current_location)
        pickup_geo = geocode_location(pickup_location)
        dropoff_geo = geocode_location(dropoff_location)

        route = get_route(current_geo, pickup_geo, dropoff_geo)

        summary = route['routes'][0]['summary']
        distance_miles = summary['distance'] / 1609.34
        duration_hours = summary['duration'] / 3600

        logs = generate_logs(duration_hours, distance_miles, cycle_used_hours)

        trip = Trip.objects.create(
            current_location=current_location,
            pickup_location=pickup_location,
            dropoff_location=dropoff_location,
            cycle_used_hours=cycle_used_hours,
            total_distance=distance_miles,
            total_duration=duration_hours,
        )

        return Response({
            'trip': TripSerializer(trip).data,
            'distance_miles': round(distance_miles, 2),
            'duration_hours': round(duration_hours, 2),
            'logs': logs,
            'geometry': route['routes'][0]['geometry'],
            'waypoints': {
                'current': current_geo,
                'pickup': pickup_geo,
                'dropoff': dropoff_geo,
            }
        })

    except Exception as e:
        return Response({'error': str(e)}, status=400)