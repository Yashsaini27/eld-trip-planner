'use client'
import { useEffect, useState } from 'react'
const polyline = require('@mapbox/polyline')

interface Props {
  geometry: string
  waypoints: {
    current: { lat: number; lng: number }
    pickup: { lat: number; lng: number }
    dropoff: { lat: number; lng: number }
  }
}

export default function RouteMap({ geometry, waypoints }: Props) {
  const [components, setComponents] = useState<any>(null)

  useEffect(() => {
    Promise.all([
      import('react-leaflet'),
      import('leaflet'),
      import('leaflet/dist/leaflet.css' as any),
    ]).then(([rl, L]) => {
      delete (L.default.Icon.Default.prototype as any)._getIconUrl
      L.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })
      setComponents({ ...rl })
    })
  }, [])

  if (!components) return (
    <div className='bg-white rounded-2xl shadow h-96 flex items-center justify-center text-gray-400'>
      Loading map...
    </div>
  )

  const { MapContainer, TileLayer, Polyline, Marker, Popup } = components
  const coordinates: [number, number][] = polyline.decode(geometry)
  const center = coordinates[Math.floor(coordinates.length / 2)]

  return (
    <div className='bg-white rounded-2xl shadow overflow-hidden' style={{ height: '500px' }}>
      <MapContainer
        key={geometry}
        center={center}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        <Polyline positions={coordinates} color='#000' weight={4} />
        <Marker position={[waypoints.current.lat, waypoints.current.lng]}>
          <Popup>📍 Current Location</Popup>
        </Marker>
        <Marker position={[waypoints.pickup.lat, waypoints.pickup.lng]}>
          <Popup>📦 Pickup</Popup>
        </Marker>
        <Marker position={[waypoints.dropoff.lat, waypoints.dropoff.lng]}>
          <Popup>🏁 Dropoff</Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}