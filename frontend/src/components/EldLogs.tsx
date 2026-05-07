'use client'
import { DayLog } from '@/services/api'
import jsPDF from 'jspdf'
import EldGrid from './EldGrid'

const stopLabel: Record<string, string> = {
  fuel: '⛽ Fuel Stop (30 min)',
  pickup: '📦 Pickup (1 hr)',
  dropoff: '🏁 Dropoff (1 hr)',
}

export default function EldLogs({ logs }: { logs: DayLog[] }) {
  async function exportPDF() {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    let y = 10

    pdf.setFontSize(18)
    pdf.setFont('helvetica', 'bold')
    pdf.text('ELD Trip Log', pageWidth / 2, y, { align: 'center' })
    y += 12

    logs.forEach(log => {
      if (y > 250) {
        pdf.addPage()
        y = 10
      }

      pdf.setFontSize(13)
      pdf.setFont('helvetica', 'bold')
      pdf.setFillColor(30, 30, 30)
      pdf.rect(10, y, pageWidth - 20, 8, 'F')
      pdf.setTextColor(255, 255, 255)
      pdf.text(`Day ${log.day}`, 14, y + 5.5)
      pdf.setTextColor(0, 0, 0)
      y += 12

      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Driving: ${log.drive_hours}h`, 14, y)
      pdf.text(`On Duty: ${log.on_duty_hours}h`, 60, y)
      pdf.text(`Off Duty: ${log.off_duty_hours}h`, 110, y)
      pdf.text(`Breaks: ${log.breaks.length}`, 160, y)
      y += 8

      const gridX = 14
      const gridY = y
      const gridW = pageWidth - 28
      const gridH = 40
      const rowH = gridH / 4
      const rowLabels = ['Off Duty', 'Sleeper', 'Driving', 'On Duty']

      pdf.setFillColor(249, 250, 251)
      pdf.rect(gridX, gridY, gridW, gridH, 'F')

      rowLabels.forEach((label, i) => {
        const ry = gridY + i * rowH
        pdf.setDrawColor(200, 200, 200)
        pdf.rect(gridX, ry, gridW, rowH)
        pdf.setFontSize(7)
        pdf.setFont('helvetica', 'normal')
        pdf.setTextColor(80, 80, 80)
        pdf.text(label, gridX + 1, ry + rowH / 2 + 1)
      })

      for (let h = 0; h <= 24; h++) {
        const hx = gridX + (h / 24) * gridW
        pdf.setDrawColor(220, 220, 220)
        pdf.line(hx, gridY, hx, gridY + gridH)
      }

      pdf.setFontSize(6)
      pdf.setTextColor(120, 120, 120)
      ;[0, 6, 12, 18, 24].forEach(h => {
        const hx = gridX + (h / 24) * gridW
        const label = h === 0 || h === 24 ? 'M' : h === 12 ? 'N' : '6'
        pdf.text(label, hx - 1, gridY - 1)
      })

      const drawBlock = (row: number, start: number, duration: number, r: number, g: number, b: number) => {
        if (duration <= 0) return
        const bx = gridX + (start / 24) * gridW
        const bw = (duration / 24) * gridW
        const by = gridY + row * rowH + 1
        const bh = rowH - 2
        pdf.setFillColor(r, g, b)
        pdf.rect(bx, by, bw, bh, 'F')
      }

      let cursor = 0

      const pickup = log.stops.find((s: any) => s.type === 'pickup')
      if (pickup) {
        drawBlock(3, cursor, pickup.duration, 249, 115, 22)
        cursor += pickup.duration
      }

      let remaining = log.drive_hours
      while (remaining > 0) {
        const seg = Math.min(8, remaining)
        drawBlock(2, cursor, seg, 59, 130, 246)
        cursor += seg
        remaining -= seg
        if (remaining > 0 && log.breaks.length > 0) {
          drawBlock(0, cursor, 0.5, 34, 197, 94)
          cursor += 0.5
        }
      }

      const fuel = log.stops.find((s: any) => s.type === 'fuel')
      if (fuel) {
        drawBlock(3, cursor, fuel.duration, 249, 115, 22)
        cursor += fuel.duration
      }

      const dropoff = log.stops.find((s: any) => s.type === 'dropoff')
      if (dropoff) {
        drawBlock(3, cursor, dropoff.duration, 249, 115, 22)
        cursor += dropoff.duration
      }

      if (cursor < 24) {
        drawBlock(0, cursor, 24 - cursor, 34, 197, 94)
      }

      y += gridH + 6

      if (log.stops.length > 0) {
        pdf.setFontSize(8)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text('Stops:', 14, y)
        y += 4
        log.stops.forEach((stop: any) => {
          pdf.setFont('helvetica', 'normal')
          const labels: Record<string, string> = {
            pickup: 'Pickup (1 hr)',
            dropoff: 'Dropoff (1 hr)',
            fuel: 'Fuel Stop (30 min)',
          }
          pdf.text(`• ${labels[stop.type] || stop.type}`, 16, y)
          y += 4
        })
      }

      y += 8
    })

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

          <EldGrid
            day={log.day}
            driveHours={log.drive_hours}
            onDutyHours={log.on_duty_hours}
            offDutyHours={log.off_duty_hours}
            stops={log.stops}
            breaks={log.breaks}
          />

          {log.stops.length > 0 && (
            <div className='space-y-1 mt-4'>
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