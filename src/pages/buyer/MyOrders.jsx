import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiPackage } from 'react-icons/fi'

const DELIVERY_COLOR = { placed: 'badge-yellow', confirmed: 'badge-blue', shipped: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-red' }

const BuyerOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/buyer/orders').then(r => setOrders(r.data.data.orders)).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">My Orders 📦</h1>
          {loading ? <p className="text-gray-400">Loading...</p>
            : orders.length === 0
              ? <div className="card text-center py-16"><FiPackage className="text-5xl text-gray-200 dark:text-slate-600 mx-auto mb-3" /><p className="text-gray-400">No orders yet</p></div>
              : <div className="space-y-4">
                  {orders.map(o => (
                    <div key={o._id} className="card flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0">
                        {o.crop?.images?.[0]?.url ? <img src={o.crop.images[0].url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🌾</div>}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{o.crop?.cropType}</h3>
                            <p className="text-sm text-gray-500">from {o.farmer?.name} · {o.quantity} units</p>
                          </div>
                          <p className="font-bold text-primary-600 text-lg">₹{o.totalPrice?.toLocaleString()}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className={`badge ${DELIVERY_COLOR[o.deliveryStatus] || 'badge-gray'}`}>{o.deliveryStatus}</span>
                          <span className={`badge ${o.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}`}>{o.paymentStatus}</span>
                          <span className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
          }
        </div>
      </div>
    </div>
  )
}

export default BuyerOrders
