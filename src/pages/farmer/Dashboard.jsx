import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiPackage, FiTrendingUp, FiActivity, FiCalendar, FiVideo, FiMessageSquare } from 'react-icons/fi'
import { GiPlantWatering, GiWheat } from 'react-icons/gi'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const STAT_COLOR = ['from-green-500 to-primary-600', 'from-blue-500 to-indigo-600', 'from-purple-500 to-pink-600', 'from-orange-500 to-red-500']

const FarmerDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/farmer/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const stats = data ? [
    { label: 'Total Crops Listed', value: data.totalCrops, icon: GiWheat, color: STAT_COLOR[0] },
    { label: 'Total Revenue', value: `₹${(data.revenue || 0).toLocaleString()}`, icon: FiTrendingUp, color: STAT_COLOR[1] },
    { label: 'Disease Reports', value: data.diseaseReports, icon: GiPlantWatering, color: STAT_COLOR[2] },
    { label: 'Consultations', value: data.consultations, icon: FiCalendar, color: STAT_COLOR[3] }
  ] : []

  const salesData = [
    { month: 'Oct', sales: 12000 }, { month: 'Nov', sales: 19000 }, { month: 'Dec', sales: 14000 },
    { month: 'Jan', sales: 22000 }, { month: 'Feb', sales: 18000 }, { month: 'Mar', sales: 27000 }
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="page-title">Namaste, {user?.name?.split(' ')[0]}! 🙏</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Here's your farm overview for today</p>
            </div>
            <Link to="/farmer/sell-crop" className="btn-primary">+ List New Crop</Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading
              ? [...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100 dark:bg-slate-700" />)
              : stats.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card flex items-center gap-4 overflow-hidden">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="text-xl text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
                  </div>
                </div>
              ))}
          </div>

          {/* Sales Chart */}
          <div className="card mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="section-title">Sales Trend</h2>
              <span className="badge-green">Last 6 months</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${v/1000}k`} />
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Sales']} />
                <Area type="monotone" dataKey="sales" stroke="#22c55e" strokeWidth={2} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Upcoming Consultations Notification */}
          {data?.upcomingConsultations?.length > 0 && (
            <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2"><FiCalendar /> Upcoming Doctor Appointments</h2>
                <Link to="/farmer/consult-expert" state={{ tab: 'history' }} className="text-xs font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">View All Bookings</Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.upcomingConsultations.map(c => (
                  <div key={c._id} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-bold">{c.expert?.profilePhoto ? <img src={c.expert.profilePhoto} className="w-10 h-10 rounded-xl object-cover" /> : c.expert?.name?.[0]}</div>
                      <div>
                        <p className="font-bold">Dr. {c.expert?.name}</p>
                        <p className="text-xs text-indigo-100">{c.expert?.specialization}</p>
                      </div>
                    </div>
                    <div className="text-xs mb-3 space-y-1 text-indigo-50">
                      <p>🕒 {new Date(c.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                      <p>💬 Mode: {c.mode}</p>
                    </div>
                    <Link to={`/expert/chat/${c.roomId}`} className="w-full py-2 bg-white text-indigo-600 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all">
                      {c.mode === 'video' || c.mode === 'both' ? <FiVideo /> : <FiMessageSquare />} Join Meeting
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Orders + Quick Links */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="section-title mb-4">Recent Orders</h2>
              {data?.recentOrders?.length
                ? data.recentOrders.map(order => (
                  <div key={order._id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{order.crop?.cropType || 'Crop'}</p>
                      <p className="text-xs text-gray-400">by {order.buyer?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary-600">₹{order.totalPrice?.toLocaleString()}</p>
                      <span className="badge-yellow text-xs">{order.deliveryStatus}</span>
                    </div>
                  </div>
                ))
                : <p className="text-sm text-gray-400 text-center py-8">No orders yet. List your first crop!</p>}
            </div>

            <div className="card">
              <h2 className="section-title mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { href: '/farmer/sell-crop', icon: '🌾', label: 'Sell Crop' },
                  { href: '/farmer/disease-detection', icon: '🔬', label: 'Disease Check' },
                  { href: '/farmer/consult-expert', icon: '👨‍🔬', label: 'Get Advice' },
                  { href: '/fertilizer', icon: '🧪', label: 'Buy Inputs' }
                ].map(({ href, icon, label }) => (
                  <Link key={href} to={href} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 dark:bg-slate-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all">
                    <span className="text-2xl">{icon}</span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FarmerDashboard
