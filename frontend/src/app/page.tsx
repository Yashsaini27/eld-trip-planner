'use client'
import { useState } from 'react'
import TripForm from '@/components/TripForm'
import TripSummary from '@/components/TripSummary'
import RouteMap from '@/components/RouteMap'
import EldLogs from '@/components/EldLogs'
import { TripResult } from '@/services/api'

export default function Home() {
  const [result, setResult] = useState<TripResult | null>(null)

  return (
    <main className='min-h-screen bg-gray-50'>
      <div className='max-w-6xl mx-auto p-6 space-y-6'>
        <div className='pt-8'>
          <h1 className='text-4xl font-bold tracking-tight'>ELD Trip Planner</h1>
          <p className='text-gray-400 mt-1'>
            Route planning and HOS log generation for property-carrying drivers
          </p>
        </div>

        <TripForm onResult={setResult} />

        {result && (
          <>
            <TripSummary result={result} />
            <RouteMap geometry={result.geometry} waypoints={result.waypoints} />
            <EldLogs logs={result.logs} />
          </>
        )}
      </div>
    </main>
  )
}