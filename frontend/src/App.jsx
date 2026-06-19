import { useState, useMemo } from 'react'
import rawData from './data/retail_data.json'

const D = rawData

// ─── helpers ───────────────────────────────────────────────────────────────
function fmtGBP(v) {
  if (v >= 1e6) return '£' + (v / 1e6).toFixed(2) + 'M'
  if (v >= 1e3) return '£' + (v / 1e3).toFixed(0) + 'K'
  return '£' + Math.round(v)
}
function fmtMetric(metric, v) {
  if (metric === 'revenue') return fmtGBP(v)
  if (metric === 'items') return v >= 1000 ? (v / 1000).toFixed(0) + 'k' : String(Math.round(v))
  return Math.round(v).toLocaleString()
}
function monthLabel(ym) {
  const names = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const [y, m] = ym.split('-')
  return names[+m - 1] + " '" + y.slice(2)
}
function titleCase(str) {
  return (str || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}
function niceMax(max) {
  if (max <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(max)))
  for (const c of [1, 2, 2.5, 5, 10]) { if (p * c >= max) return p * c }
  return p * 10
}

// Pre-compute RFM segment averages from individual records
const RFM_SEGMENTS = (() => {
  const map = {}
  for (const r of D.rfm) {
    if (!map[r.segment]) map[r.segment] = { segment: r.segment, monetary: [], frequency: [], recency: [] }
    map[r.segment].monetary.push(r.monetary)
    map[r.segment].frequency.push(r.frequency)
    map[r.segment].recency.push(r.recency)
  }
  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length
  return ['Champions', 'Loyal', 'At Risk', 'Lost'].map(s => {
    const g = map[s] || { monetary: [0], frequency: [0], recency: [0] }
    return { segment: s, avg_monetary: avg(g.monetary), avg_frequency: avg(g.frequency).toFixed(1), avg_recency: Math.round(avg(g.recency)) }
  })
})()

const SEG_COLORS = { Champions: '#1e40af', Loyal: '#2563eb', 'At Risk': '#d97706', Lost: '#94a3b8' }

// ─── pill toggle button ─────────────────────────────────────────────────────
function Pill({ label, active, onClick, small }) {
  return (
    <button onClick={onClick} style={{
      position: 'relative', padding: small ? '5px 12px' : '7px 15px',
      border: 'none', background: active ? '#1e40af' : 'transparent',
      cursor: 'pointer', borderRadius: small ? '7px' : '8px',
      fontSize: small ? '12px' : '12.5px', fontWeight: 700,
      color: active ? '#fff' : '#64748b', fontFamily: 'inherit',
      transition: 'background .15s, color .15s',
    }}>{label}</button>
  )
}

function PillGroup({ children, light }) {
  return (
    <div style={{
      display: 'inline-flex', gap: 3,
      background: light ? '#f1f3f6' : '#fff',
      border: '1px solid #e6e8ec',
      borderRadius: 10, padding: 3,
    }}>{children}</div>
  )
}

// ─── section header ─────────────────────────────────────────────────────────
function SectionHead({ label, sub }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#1e40af' }}>{label}</div>
      <div style={{ fontSize: 13.5, color: '#94a3b8', marginTop: 3 }}>{sub}</div>
    </div>
  )
}

// ─── card wrapper ────────────────────────────────────────────────────────────
function Card({ children, style }) {
  return (
    <div style={{
      background: '#fff', border: '1px solid #e6e8ec', borderRadius: 16,
      padding: '24px 26px', boxShadow: '0 1px 3px rgba(15,27,45,0.05)',
      ...style,
    }}>{children}</div>
  )
}

// ─── main app ────────────────────────────────────────────────────────────────
export default function App() {
  const [period, setPeriod] = useState('all')
  const [revMetric, setRevMetric] = useState('revenue')
  const [prodSort, setProdSort] = useState('revenue')
  const [exclUK, setExclUK] = useState(false)
  const [hoverRev, setHoverRev] = useState(null)
  const [hoverHour, setHoverHour] = useState(null)

  // ── filtered monthly data ──
  const fm = useMemo(() => {
    if (period === '2010') return D.monthly.filter(p => p.year_month.startsWith('2010'))
    if (period === '2011') return D.monthly.filter(p => p.year_month.startsWith('2011'))
    return D.monthly
  }, [period])

  const periodLabel = period === 'all'
    ? 'All time · 25 months (Dec 2009 – Dec 2011)'
    : 'Fiscal year ' + period + ' · 12 months'

  // ── KPIs ──
  const pRev = fm.reduce((a, p) => a + p.revenue, 0)
  const pOrd = fm.reduce((a, p) => a + p.orders, 0)
  const pAov = pOrd ? pRev / pOrd : 0
  const pRet = fm.reduce((a, p) => a + p.return_rate, 0) / fm.length
  const s = D.summary
  const dot = c => ({ height: 3, width: 30, borderRadius: 3, background: c })
  const kpis = [
    { label: 'Total Revenue',    value: fmtGBP(pRev),                    sub: period === 'all' ? 'Net of returns' : 'Net · ' + period, dotStyle: dot('#1e40af') },
    { label: 'Total Orders',     value: pOrd.toLocaleString(),           sub: 'Unique invoices',    dotStyle: dot('#2563eb') },
    { label: 'Active Customers', value: s.total_customers.toLocaleString(), sub: 'All-time unique', dotStyle: dot('#3b82f6') },
    { label: 'Avg Order Value',  value: '£' + pAov.toFixed(2),           sub: 'Per invoice',        dotStyle: dot('#1e40af') },
    { label: 'Unique SKUs',      value: s.total_products.toLocaleString(), sub: 'All-time catalogue', dotStyle: dot('#2563eb') },
    { label: 'Return Rate',      value: pRet.toFixed(2) + '%',           sub: 'Avg monthly',        dotStyle: dot('#d97706') },
  ]

  // ── Trend chart ──
  const n = fm.length
  const mk = revMetric
  const gMax = niceMax(Math.max(...fm.map(p => p[mk] || 0)))
  const xp = i => n === 1 ? 0 : i / (n - 1) * 100
  const ypM = v => (1 - v / gMax) * 100
  const revLinePts = fm.map((p, i) => xp(i).toFixed(2) + ',' + ypM(p[mk] || 0).toFixed(2)).join(' L')
  const revLine = 'M' + revLinePts
  const revArea = revLine + ' L100,100 L0,100 Z'
  const revGuides = [1, 0.75, 0.5, 0.25, 0].map(f => ({
    label: fmtMetric(revMetric, gMax * f),
    top: ypM(gMax * f).toFixed(2) + '%',
  }))
  const step = n > 14 ? 3 : 2
  const revXLabels = fm.map((p, i) => ({ label: monthLabel(p.year_month), show: i % step === 0 }))
  const metricTitle = revMetric === 'revenue' ? 'Monthly Revenue' : revMetric === 'orders' ? 'Monthly Orders' : 'Monthly Items Sold'
  const metricSubtitle = revMetric === 'revenue' ? 'Net monthly revenue in GBP' : revMetric === 'orders' ? 'Unique invoices per month' : 'Items shipped per month'

  // hover
  const hoverActive = hoverRev != null && hoverRev < n
  const hoverP = hoverActive ? fm[hoverRev] : null
  const hoverLeft = hoverActive ? xp(hoverRev).toFixed(2) + '%' : '0%'
  const hoverTop = hoverActive ? ypM(hoverP[mk] || 0).toFixed(2) + '%' : '0%'

  // ── Return rate ──
  const rMin = 10, rMax = 20
  const ypRet = v => (1 - (v - rMin) / (rMax - rMin)) * 100
  const retLine = 'M' + fm.map((p, i) => xp(i).toFixed(2) + ',' + ypRet(p.return_rate).toFixed(2)).join(' L')
  const retArea = retLine + ' L100,100 L0,100 Z'
  const retGuides = [20, 15, 10].map(v => ({ label: v + '%', top: ypRet(v).toFixed(2) + '%' }))
  const avgReturn = pRet.toFixed(1)

  // ── Top products ──
  const prods = [...D.top_products]
  if (prodSort === 'units') prods.sort((a, b) => b.units_sold - a.units_sold)
  else prods.sort((a, b) => b.revenue - a.revenue)
  const maxProd = prodSort === 'units' ? Math.max(...prods.map(p => p.units_sold)) : Math.max(...prods.map(p => p.revenue))
  const products = prods.slice(0, 8).map(p => {
    const metric = prodSort === 'units' ? p.units_sold : p.revenue
    return {
      name: titleCase(p.description),
      value: prodSort === 'units' ? p.units_sold.toLocaleString() + ' units' : fmtGBP(p.revenue),
      pct: (metric / maxProd * 100).toFixed(1),
    }
  })

  // ── Countries ──
  let cs = [...D.top_countries]
  if (exclUK) cs = cs.filter(c => c.country !== 'United Kingdom')
  const totalC = cs.reduce((a, c) => a + c.revenue, 0)
  const maxC = Math.max(...cs.map(c => c.revenue))
  const countries = cs.slice(0, 8).map(c => ({
    name: c.country,
    value: fmtGBP(c.revenue),
    share: (c.revenue / totalC * 100).toFixed(1) + '%',
    pct: (c.revenue / maxC * 100).toFixed(1),
  }))

  // ── Hours ──
  const hrs = D.by_hour.filter(h => h.orders > 5)
  const maxH = Math.max(...hrs.map(h => h.revenue))
  const peak = hrs.reduce((a, h) => (h.revenue > a.revenue ? h : a), hrs[0])
  const nH = hrs.length
  const hourHover = hoverHour != null && !!hrs[hoverHour]
  const hourReadout = (hoverHour != null && hrs[hoverHour])
    ? hrs[hoverHour].hour + ':00 · ' + fmtGBP(hrs[hoverHour].revenue)
    : 'Peak ' + peak.hour + ':00'

  return (
    <div style={{ minHeight: '100vh', background: '#f4f5f7', fontFamily: "'Plus Jakarta Sans',system-ui,-apple-system,sans-serif", color: '#0f1b2d', WebkitFontSmoothing: 'antialiased' }}>

      {/* Header */}
      <header style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(244,245,247,0.82)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e6e8ec' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '16px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: '#1e40af', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em', boxShadow: '0 4px 12px rgba(30,64,175,0.25)' }}>R</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Retail Analytics</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8', fontWeight: 500, marginTop: 1 }}>Online Retail II · UK E-Commerce</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8' }}>Period</span>
            <PillGroup>
              <Pill label="All time" active={period === 'all'}  onClick={() => { setPeriod('all');  setHoverRev(null) }} />
              <Pill label="2010"     active={period === '2010'} onClick={() => { setPeriod('2010'); setHoverRev(null) }} />
              <Pill label="2011"     active={period === '2011'} onClick={() => { setPeriod('2011'); setHoverRev(null) }} />
            </PillGroup>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1240, margin: '0 auto', padding: '34px 40px 72px', display: 'flex', flexDirection: 'column', gap: 44 }}>

        {/* KPIs */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionHead label="Performance Overview" sub={periodLabel} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 16 }}>
            {kpis.map((k, i) => (
              <Card key={i} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 11, borderRadius: 16 }}>
                <div style={k.dotStyle} />
                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748b' }}>{k.label}</div>
                <div style={{ fontSize: 33, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', color: '#0f1b2d' }}>{k.value}</div>
                <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{k.sub}</div>
              </Card>
            ))}
          </div>
        </section>

        {/* Trend chart */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionHead label="Trend" sub={metricSubtitle + ' · hover for detail'} />
          <Card style={{ padding: '24px 28px 26px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{metricTitle}</div>
              <PillGroup light>
                <Pill label="Revenue" active={revMetric === 'revenue'} onClick={() => { setRevMetric('revenue'); setHoverRev(null) }} />
                <Pill label="Orders"  active={revMetric === 'orders'}  onClick={() => { setRevMetric('orders');  setHoverRev(null) }} />
                <Pill label="Items"   active={revMetric === 'items'}   onClick={() => { setRevMetric('items');   setHoverRev(null) }} />
              </PillGroup>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: 300, padding: '2px 0', fontSize: 12, color: '#94a3b8', fontWeight: 600, textAlign: 'right', width: 54, flex: 'none' }}>
                {revGuides.map((g, i) => <div key={i}>{g.label}</div>)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ position: 'relative', height: 300 }}>
                  {revGuides.map((g, i) => (
                    <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: g.top, height: 1, background: '#eef0f3' }} />
                  ))}
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.16" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d={revArea} fill="url(#revGrad)" stroke="none" />
                    <path d={revLine} fill="none" stroke="#1e40af" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                  {hoverActive && (
                    <>
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: hoverLeft, width: 1, background: '#cbd5e1', pointerEvents: 'none' }} />
                      <div style={{ position: 'absolute', left: hoverLeft, top: hoverTop, width: 11, height: 11, borderRadius: '50%', background: '#1e40af', border: '2.5px solid #fff', boxShadow: '0 0 0 1.5px #1e40af', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
                      <div style={{ position: 'absolute', left: hoverLeft, top: hoverTop, transform: 'translate(-50%,calc(-100% - 16px))', background: '#0f1b2d', color: '#fff', padding: '7px 12px', borderRadius: 9, fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 6px 16px rgba(0,0,0,0.18)', fontVariantNumeric: 'tabular-nums' }}>
                        <span style={{ color: '#9dc0f5', fontWeight: 600, marginRight: 6 }}>{monthLabel(hoverP.year_month)}</span>
                        {fmtMetric(revMetric, hoverP[mk] || 0)}
                      </div>
                    </>
                  )}
                  <div onMouseLeave={() => setHoverRev(null)} style={{ position: 'absolute', inset: 0, display: 'flex' }}>
                    {fm.map((_, i) => (
                      <div key={i} onMouseEnter={() => setHoverRev(i)} style={{ flex: 1, height: '100%', cursor: 'crosshair' }} />
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
                  {revXLabels.filter(l => l.show).map((l, i) => <div key={i}>{l.label}</div>)}
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Products & Countries */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionHead label="Products & Markets" sub="Where revenue concentrates" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 24 }}>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Top Products</div>
                <PillGroup light>
                  <Pill label="Revenue" active={prodSort === 'revenue'} onClick={() => setProdSort('revenue')} small />
                  <Pill label="Units"   active={prodSort === 'units'}   onClick={() => setProdSort('units')}   small />
                </PillGroup>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 17 }}>
                {products.map((p, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0f1b2d', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#1e40af', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{p.value}</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 6, background: '#eef0f3', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: p.pct + '%', background: 'linear-gradient(90deg,#1e40af,#3b82f6)', borderRadius: 6, transition: 'width .4s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Revenue by Country</div>
                <PillGroup light>
                  <Pill label="All"      active={!exclUK} onClick={() => setExclUK(false)} small />
                  <Pill label="Excl. UK" active={exclUK}  onClick={() => setExclUK(true)}  small />
                </PillGroup>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 17 }}>
                {countries.map((c, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 600, color: '#0f1b2d', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#0f1b2d', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                        {c.value} <span style={{ color: '#94a3b8', fontWeight: 600 }}>· {c.share}</span>
                      </span>
                    </div>
                    <div style={{ height: 8, borderRadius: 6, background: '#eef0f3', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: c.pct + '%', background: 'linear-gradient(90deg,#0f1b2d,#475569)', borderRadius: 6, transition: 'width .4s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>

        {/* Operations */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionHead label="Operations" sub="When customers buy & how often they return goods" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 24 }}>

            {/* Hours */}
            <Card>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 22 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Sales by Hour</div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1e40af', fontVariantNumeric: 'tabular-nums' }}>{hourReadout}</div>
              </div>
              <div style={{ position: 'relative', height: 208 }}>
                {hourHover && (() => {
                  const gapTotal = (nH - 1) * 6
                  return (
                    <div style={{
                      position: 'absolute', top: 0, bottom: 22,
                      left: `calc((100% - ${gapTotal}px) / ${nH} * ${hoverHour} + ${hoverHour * 6}px)`,
                      width: `calc((100% - ${gapTotal}px) / ${nH})`,
                      background: 'rgba(30,64,175,0.09)', borderRadius: 6, pointerEvents: 'none',
                    }} />
                  )
                })()}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: '100%' }}>
                  {hrs.map((h, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                      <div style={{ width: '100%', borderRadius: '5px 5px 0 0', height: (h.revenue / maxH * 100).toFixed(1) + '%', background: h.hour === peak.hour ? '#1e40af' : '#9dc0f5', minHeight: 4, transition: 'height .3s' }} />
                      <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{h.hour}</span>
                    </div>
                  ))}
                </div>
                <div onMouseLeave={() => setHoverHour(null)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 22, display: 'flex', gap: 6 }}>
                  {hrs.map((_, i) => (
                    <div key={i} onMouseEnter={() => setHoverHour(i)} style={{ flex: 1, height: '100%', cursor: 'pointer' }} />
                  ))}
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 14, textAlign: 'center' }}>Revenue by hour of day (24h)</div>
            </Card>

            {/* Return rate */}
            <Card>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 22 }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Return Rate</div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#d97706' }}>Avg {avgReturn}%</div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: 208, padding: '2px 0', fontSize: 12, color: '#94a3b8', fontWeight: 600, textAlign: 'right', width: 34, flex: 'none' }}>
                  {retGuides.map((g, i) => <div key={i}>{g.label}</div>)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ position: 'relative', height: 208 }}>
                    {retGuides.map((g, i) => (
                      <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: g.top, height: 1, background: '#eef0f3' }} />
                    ))}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#d97706" stopOpacity="0.14" />
                          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d={retArea} fill="url(#retGrad)" stroke="none" />
                      <path d={retLine} fill="none" stroke="#d97706" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
                    {revXLabels.filter(l => l.show).map((l, i) => <div key={i}>{l.label}</div>)}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* RFM Segments */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <SectionHead label="Customer Segmentation" sub="RFM value profile · 500 customers sampled, 125 per segment" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))', gap: 20 }}>
            {RFM_SEGMENTS.map((sg, i) => {
              const color = SEG_COLORS[sg.segment] || '#94a3b8'
              return (
                <div key={i} style={{ background: '#fff', border: '1px solid #e6e8ec', borderTop: '3px solid ' + color, borderRadius: 16, padding: '22px 24px', boxShadow: '0 1px 3px rgba(15,27,45,0.05)', display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 11, height: 11, borderRadius: '50%', background: color }} />
                    <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{sg.segment}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      { label: 'Avg spend',  val: fmtGBP(sg.avg_monetary) },
                      { label: 'Avg orders', val: sg.avg_frequency },
                      { label: 'Last seen',  val: sg.avg_recency + 'd ago' },
                    ].map((row, j) => (
                      <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500 }}>{row.label}</span>
                        <span style={{ fontSize: 15, fontWeight: j === 0 ? 800 : 700, color: '#0f1b2d', fontVariantNumeric: 'tabular-nums' }}>{row.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <footer style={{ borderTop: '1px solid #e6e8ec', paddingTop: 24, fontSize: 12.5, color: '#94a3b8', display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
          <span>Source: UCI Online Retail II · UK gift-ware e-commerce, 2009–2011</span>
          <span>Dec 2009 – Dec 2011 · 25 months</span>
        </footer>
      </main>
    </div>
  )
}
