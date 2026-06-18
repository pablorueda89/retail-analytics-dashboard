import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function ReturnRateChart({ monthly }) {
  const data = monthly.map(m => ({ month: m.year_month, rate: m.return_rate }))
  const avg = (data.reduce((s, d) => s + (d.rate || 0), 0) / data.length).toFixed(1)

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-1">
        <h2 className="section-title mb-0">Return Rate (%) by Month</h2>
        <span className="text-xs text-amber-400 font-semibold">Avg {avg}%</span>
      </div>
      <p className="text-xs text-zinc-600 mb-4">Invoices starting with "C" = cancellations/returns</p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ right: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="month" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => v.slice(2)} interval={2} />
          <YAxis tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => `${v}%`} />
          <ReferenceLine y={parseFloat(avg)} stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={1.5} />
          <Tooltip
            contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
            formatter={v => [`${v?.toFixed(1)}%`, 'Return Rate']}
            labelStyle={{ color: '#fafafa', fontWeight: 600 }}
          />
          <Line type="monotone" dataKey="rate" stroke="#f59e0b" strokeWidth={2} dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
