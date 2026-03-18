import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiPackage, FiDollarSign, FiShoppingCart, FiTrendingDown } from 'react-icons/fi'

const BuyerDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/buyer/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const stats = data ? [
    { label: 'Total Orders', value: data.totalOrders, icon: FiShoppingCart, color: 'from-blue-500 to-indigo-600' },
    { label: 'Active Orders', value: data.pendingOrders, icon: FiPackage, color: 'from-yellow-500 to-orange-500' },
    { label: 'Completed', value: data.completedOrders, icon: FiTrendingDown, color: 'from-green-500 to-primary-600' },
    { label: 'Total Spent', value: `₹${(data.totalSpent || 0).toLocaleString()}`, icon: FiDollarSign, color: 'from-purple-500 to-pink-600' }
  ] : []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex justify-between items-center mb-8">
            <div><h1 className="page-title">Welcome, {user?.name?.split(' ')[0]}! 👋</h1><p className="text-gray-500 dark:text-gray-400">Here's your buying overview</p></div>
            <Link to="/buyer/browse" className="btn-primary">Browse Crops</Link>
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

          <div className="card">
            <h2 className="section-title mb-4">Recent Orders</h2>
            {data?.recentOrders?.length
              ? data.recentOrders.map(o => (
                <div key={o._id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-700 overflow-hidden">
                      {o.crop?.images?.[0]?.url ? <img src={o.crop.images[0].url} alt="" className="w-full h-full object-cover" /> : <span className="w-full h-full flex items-center justify-center">🌾</span>}
                    </div>
                    <div><p className="font-semibold text-sm text-gray-800 dark:text-white">{o.crop?.cropType}</p><p className="text-xs text-gray-400">from {o.farmer?.name}</p></div>
                  </div>
                  <div className="text-right"><p className="font-bold text-primary-600">₹{o.totalPrice?.toLocaleString()}</p><span className={`badge text-xs ${o.deliveryStatus === 'delivered' ? 'badge-green' : 'badge-yellow'}`}>{o.deliveryStatus}</span></div>
                </div>
              ))
              : <div className="text-center py-8"><p className="text-gray-400 mb-4">No orders yet</p><Link to="/buyer/browse" className="btn-primary">Explore Crops</Link></div>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BuyerDashboard
