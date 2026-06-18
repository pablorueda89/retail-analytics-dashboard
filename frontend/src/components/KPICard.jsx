const ACCENTS = {
  emerald: { bar: 'bg-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  teal:    { bar: 'bg-teal-500',    text: 'text-teal-400',    bg: 'bg-teal-500/10' },
  amber:   { bar: 'bg-amber-500',   text: 'text-amber-400',   bg: 'bg-amber-500/10' },
  red:     { bar: 'bg-red-500',     text: 'text-red-400',     bg: 'bg-red-500/10' },
  violet:  { bar: 'bg-violet-500',  text: 'text-violet-400',  bg: 'bg-violet-500/10' },
  sky:     { bar: 'bg-sky-500',     text: 'text-sky-400',     bg: 'bg-sky-500/10' },
}

export default function KPICard({ title, value, unit, subtitle, color = 'emerald' }) {
  const a = ACCENTS[color] || ACCENTS.emerald
  return (
    <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-5 flex flex-col gap-3">
      <div className={`h-0.5 w-8 rounded-full ${a.bar}`} />
      <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">{title}</p>
      <div className="flex items-end gap-1.5">
        <span className={`kpi-value ${a.text}`}>{value}</span>
        {unit && <span className="text-sm text-zinc-500 mb-1">{unit}</span>}
      </div>
      {subtitle && <p className="text-xs text-zinc-600">{subtitle}</p>}
    </div>
  )
}
