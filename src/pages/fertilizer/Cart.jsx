import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiTrash2, FiShoppingCart, FiArrowRight } from 'react-icons/fi'

const Cart = () => {
  const [cart, setCart] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/fertilizers/cart/items')
      setCart(data.data.cart)
      setTotal(data.data.total)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchCart() }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-4xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">My Cart 🛒</h1>
          {loading ? <p className="text-gray-400">Loading cart...</p>
            : cart.length === 0
              ? <div className="card text-center py-16"><FiShoppingCart className="text-5xl text-gray-200 dark:text-slate-600 mx-auto mb-3" /><p className="text-gray-400 mb-4">Your cart is empty</p><Link to="/fertilizer" className="btn-primary">Browse Products</Link></div>
              : <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-3">
                    {cart.map((item, i) => (
                      <div key={i} className="card flex items-center gap-4">
                        <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-slate-700 flex items-center justify-center text-2xl">🧪</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{item.product?.name || 'Product'}</h3>
                          <p className="text-sm text-primary-600">₹{item.product?.marketPrice}/{item.product?.unit}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">x{item.quantity}</span>
                          <span className="font-bold text-primary-700">₹{(item.product?.marketPrice * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="card h-fit">
                    <h2 className="section-title mb-4">Order Summary</h2>
                    <div className="flex justify-between text-sm mb-2"><span className="text-gray-500">Subtotal</span><span>₹{total.toLocaleString()}</span></div>
                    <div className="flex justify-between text-sm mb-2"><span className="text-gray-500">Delivery</span><span className="text-green-600">Free</span></div>
                    <hr className="my-3 border-gray-100 dark:border-slate-700" />
                    <div className="flex justify-between font-bold mb-4"><span>Total</span><span className="text-primary-600">₹{total.toLocaleString()}</span></div>
                    <Link to="/fertilizer/checkout" className="btn-primary w-full justify-center">Checkout <FiArrowRight /></Link>
                  </div>
                </div>}
        </div>
      </div>
    </div>
  )
}

export default Cart
