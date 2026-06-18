import data from './data/retail_data.json'
import KPICard from './components/KPICard'
import RevenueChart from './components/RevenueChart'
import TopProducts from './components/TopProducts'
import CountriesChart from './components/CountriesChart'
import HourlyChart from './components/HourlyChart'
import RFMChart from './components/RFMChart'
import ReturnRateChart from './components/ReturnRateChart'

const { summary, monthly, top_products, top_countries, by_hour, rfm } = data

const fmtRevenue = (v) => v >= 1e6 ? `£${(v/1e6).toFixed(2)}M` : `£${(v/1e3).toFixed(0)}k`
const fmtNum = (v) => v?.toLocaleString()

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-950">

      {/* Accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600" />

      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-black tracking-tight text-white uppercase">
              Retail Analytics
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5 font-medium">
              UCI Online Retail II &middot; UK E-Commerce &middot; {summary.date_range}
            </p>
          </div>
          <span className="badge bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
            1M+ Transactions
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* KPIs */}
        <section>
          <p className="section-title">Performance Overview</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KPICard title="Total Revenue"   value={fmtRevenue(summary.total_revenue)}  subtitle="Net of returns"      color="emerald" />
            <KPICard title="Total Orders"    value={fmtNum(summary.total_orders)}        subtitle="Unique invoices"     color="teal"    />
            <KPICard title="Customers"       value={fmtNum(summary.total_customers)}     subtitle="Unique IDs"          color="violet"  />
            <KPICard title="Avg Order Value" value={`£${summary.avg_order_value}`}       subtitle="Per invoice"         color="sky"     />
            <KPICard title="Unique SKUs"     value={fmtNum(summary.total_products)}      subtitle="Product catalogue"   color="amber"   />
            <KPICard title="Return Rate"     value={`${summary.return_rate_pct}%`}       subtitle="Avg monthly"         color="red"     />
          </div>
        </section>

        {/* Revenue trend */}
        <RevenueChart monthly={monthly} />

        {/* Products + Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopProducts products={top_products} />
          <CountriesChart countries={top_countries} />
        </div>

        {/* Hourly + Returns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HourlyChart byHour={by_hour} />
          <ReturnRateChart monthly={monthly} />
        </div>

        {/* RFM */}
        <RFMChart rfm={rfm} />

      </main>

      <footer className="border-t border-zinc-800 mt-12 py-6 text-center text-xs text-zinc-600">
        Dataset:{' '}
        <a href="https://archive.ics.uci.edu/dataset/502/online+retail+ii"
          className="text-emerald-600 hover:text-emerald-400 transition-colors" target="_blank" rel="noreferrer">
          UCI Online Retail II
        </a>
        {' '}&middot; ETL: Python + pandas + SQLite &middot; Frontend: React + Recharts + Tailwind
      </footer>
    </div>
  )
}
