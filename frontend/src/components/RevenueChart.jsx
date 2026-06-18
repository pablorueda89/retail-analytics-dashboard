import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

const fmt = (v) => v >= 1e6 ? `£${(v/1e6).toFixed(1)}M` : `£${(v/1e3).toFixed(0)}k`

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-xs space-y-1">
      <p className="font-semibold text-white mb-2">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {p.name === 'Return Rate' ? `${p.value?.toFixed(1)}%` : fmt(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function RevenueChart({ monthly }) {
  const [showReturns, setShowReturns] = useState(false)

  const data = monthly.map(m => ({
    month: m.year_month,
    revenue: m.revenue,
    return_revenue: m.return_revenue,
    return_rate: m.return_rate,
  }))

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title mb-0">Monthly Revenue Trend</h2>
        <button
          onClick={() => setShowReturns(!showReturns)}
          className={`text-xs px-3 py-1 rounded transition-all border font-medium ${
            showReturns ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-zinc-800 text-zinc-500 border-zinc-700 hover:text-zinc-300'
          }`}
        >
          {showReturns ? '▼ Hide Returns' : '▲ Show Returns'}
        </button>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ right: 10 }}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="month" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => v.slice(2)} interval={2} />
          <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2}
            fill="url(#revGrad)" dot={false} />
          {showReturns && (
            <Area type="monotone" dataKey="return_revenue" name="Returns" stroke="#ef4444" strokeWidth={1.5}
              fill="url(#retGrad)" dot={false} />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
