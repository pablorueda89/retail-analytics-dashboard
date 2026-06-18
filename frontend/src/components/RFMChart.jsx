import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts'

const SEGMENT_COLORS = {
  Champions: '#10b981',
  Loyal:     '#3b82f6',
  'At Risk': '#f59e0b',
  Lost:      '#ef4444',
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-xs space-y-1">
      <p className="font-semibold" style={{ color: SEGMENT_COLORS[d.segment] }}>{d.segment}</p>
      <p className="text-zinc-400">Recency: <span className="text-white">{d.recency} days ago</span></p>
      <p className="text-zinc-400">Frequency: <span className="text-white">{d.frequency} orders</span></p>
      <p className="text-zinc-400">Monetary: <span className="text-white">£{d.monetary?.toFixed(0)}</span></p>
    </div>
  )
}

export default function RFMChart({ rfm }) {
  const segments = ['Champions', 'Loyal', 'At Risk', 'Lost']

  return (
    <div className="card">
      <h2 className="section-title">RFM Customer Segmentation</h2>
      <p className="text-xs text-zinc-600 mb-4">
        Recency vs Monetary — bubble size = frequency · {rfm.length} customers sampled
      </p>
      <div className="flex gap-3 flex-wrap mb-4">
        {segments.map(s => (
          <span key={s} className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: SEGMENT_COLORS[s] }} />
            {s}
          </span>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart margin={{ right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis type="number" dataKey="recency" name="Recency"
            label={{ value: 'Days since last purchase', position: 'insideBottom', offset: -5, fill: '#4b5563', fontSize: 10 }}
            tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis type="number" dataKey="monetary" name="Revenue"
            tickFormatter={v => `£${(v/1e3).toFixed(0)}k`}
            label={{ value: 'Total spend', angle: -90, position: 'insideLeft', fill: '#4b5563', fontSize: 10 }}
            tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Scatter data={rfm} r={5}>
            {rfm.map((d, i) => (
              <Cell key={i} fill={SEGMENT_COLORS[d.segment] || '#71717a'} fillOpacity={0.75} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
