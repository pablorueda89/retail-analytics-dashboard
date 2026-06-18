import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const fmt = (v) => v >= 1e6 ? `£${(v/1e6).toFixed(1)}M` : `£${(v/1e3).toFixed(0)}k`

export default function CountriesChart({ countries }) {
  const data = [...countries].sort((a, b) => b.revenue - a.revenue)

  return (
    <div className="card">
      <h2 className="section-title">Revenue by Country</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis dataKey="country" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false}
            angle={-40} textAnchor="end" interval={0}
            tickFormatter={v => v.replace('United Kingdom', 'UK').replace('United States', 'USA')} />
          <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
          <Tooltip
            contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            formatter={(v, n, p) => [fmt(v), 'Revenue']}
            labelStyle={{ color: '#f9fafb', fontWeight: 600 }}
          />
          <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.country === 'United Kingdom' ? '#3b82f6' : '#1d4ed8'} fillOpacity={i === 0 ? 1 : 0.7} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
