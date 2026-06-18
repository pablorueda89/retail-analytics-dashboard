import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const fmt = (v) => `£${(v/1e3).toFixed(0)}k`

export default function HourlyChart({ byHour }) {
  const data = Array.from({ length: 24 }, (_, h) => {
    const found = byHour.find(d => d.hour === h)
    return { hour: `${String(h).padStart(2,'0')}:00`, revenue: found?.revenue || 0, orders: found?.orders || 0 }
  })
  const max = Math.max(...data.map(d => d.revenue))

  return (
    <div className="card">
      <h2 className="section-title">Sales Activity by Hour of Day</h2>
      <p className="text-xs text-gray-600 mb-4">Peak hours highlighted — UK timezone (GMT)</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ right: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 9 }} axisLine={false} tickLine={false}
            interval={2} />
          <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
          <Tooltip
            contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            formatter={(v, n) => [n === 'revenue' ? fmt(v) : v.toLocaleString(), n === 'revenue' ? 'Revenue' : 'Orders']}
            labelStyle={{ color: '#f9fafb', fontWeight: 600 }}
          />
          <Bar dataKey="revenue" radius={[3, 3, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.revenue >= max * 0.7 ? '#3b82f6' : d.revenue >= max * 0.4 ? '#1d4ed8' : '#1e3a8a'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
