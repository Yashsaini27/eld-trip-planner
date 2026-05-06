import { DayLog } from '@/services/api'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const stopLabel: Record<string, string> = {
  fuel: '⛽ Fuel Stop (30 min)',
  pickup: '📦 Pickup (1 hr)',
  dropoff: '🏁 Dropoff (1 hr)',
}

export default function EldLogs({ logs }: { logs: DayLog[] }) {
  async function exportPDF() {
    const element = document.getElementById('eld-logs')
    if (!element) return
    const canvas = await html2canvas(element)
    const pdf = new jsPDF()
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 10, 190, 0)
    pdf.save('eld-logs.pdf')
  }

  return (
    <div className='space-y-4' id='eld-logs'>
      <div className='flex justify-between items-center'>
        <h2 className='text-2xl font-bold'>Generated ELD Logs</h2>
        <button onClick={exportPDF}
          className='bg-black text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-800 transition'>
          Export PDF
        </button>
      </div>

      {logs.map(log => (
        <div key={log.day}
          className={`bg-white rounded-2xl shadow p-6 ${log.cycle_warning ? 'border-2 border-red-400' : ''}`}>
          <div className='flex justify-between items-center mb-4'>
            <h3 className='text-xl font-bold'>Day {log.day}</h3>
            {log.cycle_warning && (
              <span className='bg-red-100 text-red-700 text-xs px-3 py-1 rounded-full font-semibold'>
                ⚠️ Cycle Limit Warning
              </span>
            )}
          </div>

          <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-4'>
            {[
              { label: 'Driving', value: `${log.drive_hours}h`, color: 'bg-blue-50 text-blue-700' },
              { label: 'On Duty', value: `${log.on_duty_hours}h`, color: 'bg-orange-50 text-orange-700' },
              { label: 'Off Duty', value: `${log.off_duty_hours}h`, color: 'bg-green-50 text-green-700' },
              { label: 'Breaks', value: log.breaks.length, color: 'bg-gray-50 text-gray-700' },
            ].map(item => (
              <div key={item.label} className={`rounded-xl p-3 ${item.color}`}>
                <p className='text-xs opacity-70'>{item.label}</p>
                <p className='text-xl font-bold'>{item.value}</p>
              </div>
            ))}
          </div>

          {log.stops.length > 0 && (
            <div className='space-y-1'>
              <p className='text-xs text-gray-400 font-semibold uppercase tracking-wide'>Stops</p>
              {log.stops.map((stop, i) => (
                <div key={i} className='text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2'>
                  {stopLabel[stop.type] || stop.type}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}