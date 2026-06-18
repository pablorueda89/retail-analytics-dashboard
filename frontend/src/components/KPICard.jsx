export default function KPICard({ title, value, unit, subtitle, color = 'blue', icon }) {
  const colors = {
    blue:   'ring-blue-500/30 text-blue-400',
    green:  'ring-emerald-500/30 text-emerald-400',
    amber:  'ring-amber-500/30 text-amber-400',
    red:    'ring-red-500/30 text-red-400',
    purple: 'ring-purple-500/30 text-purple-400',
    cyan:   'ring-cyan-500/30 text-cyan-400',
  }
  const [ring, text] = (colors[color] || colors.blue).split(' ')
  return (
    <div className={`card ring-1 ${ring}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">{title}</p>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className="flex items-end gap-1.5">
        <span className={`text-3xl font-bold ${text}`}>{value}</span>
        {unit && <span className="text-sm text-gray-400 mb-0.5">{unit}</span>}
      </div>
      {subtitle && <p className="text-xs text-gray-600 mt-2">{subtitle}</p>}
    </div>
  )
}
