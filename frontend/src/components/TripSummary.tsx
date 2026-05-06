import { TripResult } from '@/services/api'

export default function TripSummary({ result }: { result: TripResult }) {
  const totalOnDuty = result.logs.reduce((a, l) => a + l.on_duty_hours, 0)
  const remainingCycle = 70 - totalOnDuty

  const stats = [
    { label: 'Total Distance', value: `${result.distance_miles} mi` },
    { label: 'Drive Time', value: `${result.duration_hours} hrs` },
    { label: 'Log Days', value: result.logs.length },
    { label: 'Cycle Remaining', value: `${Math.max(0, remainingCycle).toFixed(1)} hrs` },
  ]

  return (
    <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
      {stats.map(stat => (
        <div key={stat.label} className='bg-white rounded-2xl shadow p-5'>
          <p className='text-gray-400 text-sm'>{stat.label}</p>
          <p className='text-2xl font-bold mt-1'>{stat.value}</p>
        </div>
      ))}
    </div>
  )
}