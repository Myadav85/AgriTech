import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiCheckCircle } from 'react-icons/fi'

const Checkout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [form, setForm] = useState({ name: '', mobile: '', address: '', city: '', state: '', pincode: '' })
  const [payment, setPayment] = useState('cod')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const handleCheckout = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/fertilizers/checkout', { deliveryAddress: form, paymentMethod: payment })
      setSuccess(true)
      setTimeout(() => navigate('/fertilizer'), 3000)
    } catch (err) { toast.error(err.response?.data?.message || 'Checkout failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-xl mx-auto animate-fade-in">
          {success
            ? <div className="card text-center py-16">
                <FiCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
                <h2 className="text-2xl font-heading font-bold text-gray-900 dark:text-white mb-2">Order Placed!</h2>
                <p className="text-gray-500 dark:text-gray-400">Redirecting to marketplace...</p>
              </div>
            : <>
                <h1 className="page-title mb-6">Checkout ✅</h1>
                <form onSubmit={handleCheckout} className="space-y-6">
                  <div className="card space-y-4">
                    <h2 className="section-title">Delivery Address</h2>
                    {[['name','Full Name'],['mobile','Mobile Number'],['address','Street Address'],['city','City'],['state','State'],['pincode','Pincode']].map(([f,l]) => (
                      <input key={f} value={form[f]} onChange={e => setForm(p => ({ ...p, [f]: e.target.value }))} placeholder={l} required className="input-field" />
                    ))}
                  </div>
                  <div className="card">
                    <h2 className="section-title mb-4">Payment Method</h2>
                    <div className="space-y-3">
                      {[['cod','💵 Cash on Delivery'],['upi','📱 UPI'],['netbanking','🏦 Net Banking'],['card','💳 Card']].map(([v, l]) => (
                        <label key={v} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${payment === v ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-slate-600'}`}>
                          <input type="radio" value={v} checked={payment === v} onChange={() => setPayment(v)} className="accent-primary-600" />
                          <span className="font-medium text-gray-700 dark:text-gray-300">{l}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-base">
                    {loading ? 'Placing Order...' : 'Place Order 🎉'}
                  </button>
                </form>
              </>}
        </div>
      </div>
    </div>
  )
}

export default Checkout
