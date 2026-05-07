'use client'

interface Props {
  day: number
  driveHours: number
  onDutyHours: number
  offDutyHours: number
  stops: { type: string; duration: number }[]
  breaks: { duration: number }[]
}

export default function EldGrid({ day, driveHours, onDutyHours, offDutyHours, stops, breaks }: Props) {
  const HOURS = 24
  const CELL_WIDTH = 100 / HOURS

  // Build timeline blocks
  const blocks: { row: number; start: number; duration: number; color: string }[] = []

  let cursor = 0

  // Row 0 = Off Duty, Row 1 = Sleeper, Row 2 = Driving, Row 3 = On Duty

  // Start with off duty from previous rest (only day > 1)
  if (day > 1) {
    blocks.push({ row: 0, start: cursor, duration: 10, color: '#22c55e' })
    cursor += 10
  }

  // Pickup on duty
  const pickup = stops.find(s => s.type === 'pickup')
  if (pickup) {
    blocks.push({ row: 3, start: cursor, duration: pickup.duration, color: '#f97316' })
    cursor += pickup.duration
  }

  // Driving blocks with breaks
  let remainingDrive = driveHours
  let driveDone = 0

  while (remainingDrive > 0) {
    const driveSegment = Math.min(8, remainingDrive)
    blocks.push({ row: 2, start: cursor, duration: driveSegment, color: '#3b82f6' })
    cursor += driveSegment
    remainingDrive -= driveSegment
    driveDone += driveSegment

    if (remainingDrive > 0 && breaks.length > 0) {
      blocks.push({ row: 0, start: cursor, duration: 0.5, color: '#22c55e' })
      cursor += 0.5
    }
  }

  // Fuel stop
  const fuel = stops.find(s => s.type === 'fuel')
  if (fuel) {
    blocks.push({ row: 3, start: cursor, duration: fuel.duration, color: '#f97316' })
    cursor += fuel.duration
  }

  // Dropoff
  const dropoff = stops.find(s => s.type === 'dropoff')
  if (dropoff) {
    blocks.push({ row: 3, start: cursor, duration: dropoff.duration, color: '#f97316' })
    cursor += dropoff.duration
  }

  // Remaining off duty
  if (cursor < HOURS) {
    blocks.push({ row: 0, start: cursor, duration: HOURS - cursor, color: '#22c55e' })
  }

  const rows = ['Off Duty', 'Sleeper Berth', 'Driving', 'On Duty (Not Driving)']
  const rowColors = ['#22c55e', '#8b5cf6', '#3b82f6', '#f97316']

  return (
    <div className='mt-4'>
      <p className='text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2'>
        24-Hour Log Grid
      </p>

      {/* Hour markers */}
      <div className='flex border-b border-gray-200 mb-1'>
        <div className='w-32 shrink-0' />
        <div className='flex-1 flex'>
          {Array.from({ length: 25 }).map((_, i) => (
            <div key={i} style={{ width: `${CELL_WIDTH}%` }}
              className='text-xs text-gray-400 text-center'>
              {i === 0 ? 'M' : i === 6 ? '6' : i === 12 ? 'N' : i === 18 ? '6' : i === 24 ? 'M' : ''}
            </div>
          ))}
        </div>
      </div>

      {/* Grid rows */}
      {rows.map((rowLabel, rowIndex) => (
        <div key={rowIndex} className='flex items-center mb-1'>
          {/* Row label */}
          <div className='w-32 shrink-0 text-xs text-gray-600 font-medium pr-2 text-right'>
            {rowLabel}
          </div>

          {/* Grid */}
          <div className='flex-1 relative h-8 bg-gray-50 border border-gray-200 rounded'>
            {/* Hour grid lines */}
            {Array.from({ length: 25 }).map((_, i) => (
              <div key={i}
                style={{ left: `${(i / 24) * 100}%` }}
                className='absolute top-0 bottom-0 border-l border-gray-200' />
            ))}

            {/* Blocks for this row */}
            {blocks
              .filter(b => b.row === rowIndex)
              .map((b, i) => (
                <div key={i}
                  style={{
                    left: `${(b.start / 24) * 100}%`,
                    width: `${(b.duration / 24) * 100}%`,
                    backgroundColor: b.color,
                    opacity: 0.85,
                  }}
                  className='absolute top-1 bottom-1 rounded'
                />
              ))}
          </div>
        </div>
      ))}

      {/* Legend */}
      <div className='flex gap-4 mt-2'>
        {[
          { label: 'Off Duty / Break', color: '#22c55e' },
          { label: 'Driving', color: '#3b82f6' },
          { label: 'On Duty', color: '#f97316' },
          { label: 'Sleeper', color: '#8b5cf6' },
        ].map(item => (
          <div key={item.label} className='flex items-center gap-1'>
            <div className='w-3 h-3 rounded' style={{ backgroundColor: item.color }} />
            <span className='text-xs text-gray-500'>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}