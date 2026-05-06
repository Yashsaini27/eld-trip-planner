import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
})

export interface TripRequest {
  current_location: string
  pickup_location: string
  dropoff_location: string
  cycle_used_hours: number
}

export interface Stop {
  type: 'fuel' | 'pickup' | 'dropoff'
  duration: number
}

export interface Break {
  duration: number
}

export interface DayLog {
  day: number
  drive_hours: number
  on_duty_hours: number
  off_duty_hours: number
  breaks: Break[]
  stops: Stop[]
  cycle_warning?: boolean
}

export interface TripResult {
  distance_miles: number
  duration_hours: number
  logs: DayLog[]
  geometry: string
  waypoints: {
    current: { lat: number; lng: number }
    pickup: { lat: number; lng: number }
    dropoff: { lat: number; lng: number }
  }
}