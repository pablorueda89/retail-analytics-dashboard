import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = ['#3b82f6','#06b6d4','#8b5cf6','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316','#6366f1']
const fmt = (v) => v >= 1e6 ? `£${(v/1e6).toFixed(2)}M` : `£${(v/1e3).toFixed(0)}k`

export default function TopProducts({ products }) {
  const data = products.map(p => ({
    name: (p.description || p.stock_code || '').slice(0, 28),
    revenue: p.revenue,
    units: p.units_sold,
  }))

  return (
    <div className="card">
      <h2 className="section-title">Top 10 Products by Revenue</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ left: 160, right: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" horizontal={false} />
          <XAxis type="number" tickFormatter={fmt} tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#d1d5db', fontSize: 10 }} axisLine={false} tickLine={false} width={155} />
          <Tooltip
            contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            formatter={(v, n) => [n === 'revenue' ? fmt(v) : v.toLocaleString(), n === 'revenue' ? 'Revenue' : 'Units']}
            labelStyle={{ color: '#f9fafb', fontWeight: 600 }}
          />
          <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
