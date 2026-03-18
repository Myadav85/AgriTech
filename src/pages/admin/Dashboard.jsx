import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiUsers, FiPackage, FiShoppingCart, FiDollarSign, FiClock } from 'react-icons/fi'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444']

const AdminDashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const stats = data ? [
    { label: 'Total Users', value: data.totalUsers, icon: FiUsers, color: 'from-blue-500 to-indigo-600' },
    { label: 'Pending Crops', value: data.pendingCrops, icon: FiClock, color: 'from-yellow-500 to-orange-500' },
    { label: 'Total Orders', value: data.totalOrders, icon: FiShoppingCart, color: 'from-purple-500 to-pink-600' },
    { label: 'Total Revenue', value: `₹${(data.revenue || 0).toLocaleString()}`, icon: FiDollarSign, color: 'from-green-500 to-primary-600' }
  ] : []

  const pieData = (data?.usersByRole || []).map(r => ({ name: r._id, value: r.count }))

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="page-title">Admin Dashboard ⚙️</h1><p className="text-gray-500 dark:text-gray-400">Platform overview and analytics</p></div>
            <Link to="/admin/crop-approval" className="btn-primary relative">
              Pending Approvals
              {data?.pendingCrops > 0 && <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{data.pendingCrops}</span>}
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100 dark:bg-slate-700" />)
              : stats.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}><Icon className="text-xl text-white" /></div>
                  <div><p className="text-xs text-gray-500 dark:text-gray-400">{label}</p><p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p></div>
                </div>
              ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <div className="card">
              <h2 className="section-title mb-4">Users by Role</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h2 className="section-title mb-4">Recent Activity</h2>
              {data?.recentActivity?.length
                ? data.recentActivity.slice(0, 5).map(o => (
                  <div key={o._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div><p className="text-sm font-medium text-gray-800 dark:text-white">{o.crop?.cropType} purchase</p><p className="text-xs text-gray-400">by {o.buyer?.name}</p></div>
                    <span className="font-bold text-primary-600 text-sm">₹{o.totalPrice?.toLocaleString()}</span>
                  </div>
                ))
                : <p className="text-gray-400 text-sm text-center py-8">No activity yet</p>}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { href: '/admin/crop-approval', icon: '✅', label: 'Crop Approval', desc: `${data?.pendingCrops || 0} pending` },
              { href: '/admin/users', icon: '👥', label: 'User Management', desc: `${data?.totalUsers || 0} users` },
              { href: '/admin/fertilizers', icon: '🧪', label: 'Fertilizers', desc: `${data?.totalFertilizers || 0} products` },
              { href: '/admin/settings', icon: '⚙️', label: 'Settings', desc: 'Configure platform' }
            ].map(({ href, icon, label, desc }) => (
              <Link key={href} to={href} className="card-hover text-center">
                <div className="text-3xl mb-2">{icon}</div>
                <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{label}</h3>
                <p className="text-xs text-gray-400 mt-1">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
