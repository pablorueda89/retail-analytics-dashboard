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
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              🛒 Retail Analytics Dashboard
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              UCI Online Retail II · UK E-Commerce · {summary.date_range}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30 text-xs px-3 py-1">
              ~1M Transactions
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* KPIs */}
        <section>
          <p className="section-title">Key Performance Indicators</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KPICard title="Total Revenue"    value={fmtRevenue(summary.total_revenue)}   subtitle="Net of returns"       color="blue"   icon="💷" />
            <KPICard title="Total Orders"     value={fmtNum(summary.total_orders)}         subtitle="Unique invoices"      color="green"  icon="📦" />
            <KPICard title="Customers"        value={fmtNum(summary.total_customers)}      subtitle="Unique customer IDs"  color="purple" icon="👥" />
            <KPICard title="Avg Order Value"  value={`£${summary.avg_order_value}`}        subtitle="Per invoice"          color="cyan"   icon="🧾" />
            <KPICard title="Products"         value={fmtNum(summary.total_products)}       subtitle="Unique SKUs"          color="amber"  icon="🏷️" />
            <KPICard title="Return Rate"      value={`${summary.return_rate_pct}%`}        subtitle="Avg monthly"          color="red"    icon="↩️" />
          </div>
        </section>

        {/* Revenue over time (full width) */}
        <RevenueChart monthly={monthly} />

        {/* Products + Countries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopProducts products={top_products} />
          <CountriesChart countries={top_countries} />
        </div>

        {/* Hourly + Return Rate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HourlyChart byHour={by_hour} />
          <ReturnRateChart monthly={monthly} />
        </div>

        {/* RFM (full width) */}
        <RFMChart rfm={rfm} />

      </main>

      <footer className="border-t border-gray-800 mt-12 py-6 text-center text-xs text-gray-600">
        Dataset:{' '}
        <a href="https://archive.ics.uci.edu/dataset/502/online+retail+ii"
          className="text-blue-500 hover:underline" target="_blank" rel="noreferrer">
          UCI Online Retail II
        </a>
        {' '}· ETL: Python + pandas + SQLite · Frontend: React + Recharts + Tailwind
      </footer>
    </div>
  )
}
