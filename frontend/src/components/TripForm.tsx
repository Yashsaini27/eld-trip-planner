'use client'
import { useState } from 'react'
import { api, TripRequest, TripResult } from '@/services/api'

interface Props {
  onResult: (result: TripResult) => void
}

export default function TripForm({ onResult }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<TripRequest>({
    current_location: '',
    pickup_location: '',
    dropoff_location: '',
    cycle_used_hours: 0,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await api.post<TripResult>('/trips/create/', form)
      onResult(response.data)
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Something went wrong. Check your inputs.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-black text-sm'

  return (
    <form onSubmit={handleSubmit} className='bg-white rounded-2xl shadow p-6 space-y-4'>
      <h2 className='text-xl font-bold'>Plan Your Trip</h2>

      {error && (
        <div className='bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm'>
          {error}
        </div>
      )}

      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <div>
          <label className='text-sm text-gray-500 mb-1 block'>Current Location</label>
          <input className={inputClass} placeholder='e.g. Dallas, TX'
            onChange={e => setForm({ ...form, current_location: e.target.value })} />
        </div>
        <div>
          <label className='text-sm text-gray-500 mb-1 block'>Pickup Location</label>
          <input className={inputClass} placeholder='e.g. Houston, TX'
            onChange={e => setForm({ ...form, pickup_location: e.target.value })} />
        </div>
        <div>
          <label className='text-sm text-gray-500 mb-1 block'>Dropoff Location</label>
          <input className={inputClass} placeholder='e.g. Atlanta, GA'
            onChange={e => setForm({ ...form, dropoff_location: e.target.value })} />
        </div>
        <div>
          <label className='text-sm text-black-500 mb-1 block'>Current Cycle Used (hrs)</label>
          <input type='number' min='0' max='70' className={inputClass} placeholder='e.g. 22'
            onChange={e => setForm({ ...form, cycle_used_hours: Number(e.target.value) })} />
        </div>
      </div>

      <button type='submit' disabled={loading}
        className='w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition disabled:opacity-50'>
        {loading ? 'Generating Route...' : 'Generate Trip Plan'}
      </button>
    </form>
  )
}