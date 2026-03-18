import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiPackage } from 'react-icons/fi'

const DELIVERY_COLOR = { placed: 'badge-yellow', confirmed: 'badge-blue', shipped: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-red' }

const FarmerOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/farmer/orders').then(r => setOrders(r.data.data.orders)).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">Orders 📦</h1>
          <div className="card">
            {loading
              ? <div className="py-12 text-center text-gray-400">Loading orders...</div>
              : orders.length === 0
                ? <div className="py-16 text-center"><FiPackage className="text-5xl text-gray-200 dark:text-slate-600 mx-auto mb-3" /><p className="text-gray-400">No orders yet</p></div>
                : <div className="table-wrapper">
                    <table className="w-full">
                      <thead className="table-header"><tr>
                        {['Invoice', 'Crop', 'Buyer', 'Quantity', 'Total', 'Payment', 'Delivery', 'Date'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {orders.map(o => (
                          <tr key={o._id} className="table-row">
                            <td className="px-4 py-3 text-xs font-mono text-gray-500">{o.invoiceNumber}</td>
                            <td className="px-4 py-3 font-semibold text-sm">{o.crop?.cropType}</td>
                            <td className="px-4 py-3 text-sm">{o.buyer?.name}</td>
                            <td className="px-4 py-3 text-sm">{o.quantity}</td>
                            <td className="px-4 py-3 font-bold text-primary-600">₹{o.totalPrice?.toLocaleString()}</td>
                            <td className="px-4 py-3"><span className={`badge ${o.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}`}>{o.paymentStatus}</span></td>
                            <td className="px-4 py-3"><span className={`badge ${DELIVERY_COLOR[o.deliveryStatus] || 'badge-gray'}`}>{o.deliveryStatus}</span></td>
                            <td className="px-4 py-3 text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FarmerOrders
