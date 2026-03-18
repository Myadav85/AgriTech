import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiMapPin, FiStar, FiShoppingCart } from 'react-icons/fi'

const CropDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [crop, setCrop] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [qty, setQty] = useState(1)
  const [ordering, setOrdering] = useState(false)
  const [activeImg, setActiveImg] = useState(0)
  const [showOrder, setShowOrder] = useState(false)
  const [address, setAddress] = useState({ name: '', mobile: '', address: '', city: '', state: '', pincode: '' })

  useEffect(() => {
    api.get(`/buyer/crops/${id}`).then(r => setCrop(r.data.data.crop)).catch(() => toast.error('Crop not found')).finally(() => setLoading(false))
  }, [id])

  const handleOrder = async () => {
    setOrdering(true)
    try {
      await api.post('/buyer/orders', { cropId: id, quantity: qty, paymentMethod: 'cod', deliveryAddress: address })
      toast.success('Order placed successfully!')
      navigate('/buyer/orders')
    } catch (err) { toast.error(err.response?.data?.message || 'Order failed') }
    finally { setOrdering(false) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-5xl mx-auto animate-fade-in">
          {crop && (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Images */}
              <div>
                <div className="rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-700 h-72 mb-3">
                  {crop.images?.[activeImg]?.url ? <img src={crop.images[activeImg].url} alt={crop.cropType} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-6xl">🌾</div>}
                </div>
                {crop.images?.length > 1 && (
                  <div className="flex gap-2">
                    {crop.images.map((img, i) => (
                      <button key={i} onClick={() => setActiveImg(i)} className={`w-16 h-16 rounded-xl overflow-hidden border-2 ${activeImg === i ? 'border-primary-500' : 'border-transparent'}`}>
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Details */}
              <div>
                <div className="flex items-start justify-between mb-2">
                  <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-white">{crop.cropType} {crop.variety && `(${crop.variety})`}</h1>
                  {crop.isOrganic && <span className="badge-green">🌿 Organic</span>}
                </div>
                <p className="text-3xl font-bold text-primary-600 mb-1">₹{crop.price}/{crop.unit}</p>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{crop.quantity} {crop.unit} available</p>

                {crop.description && <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{crop.description}</p>}

                {/* Farmer */}
                <div className="card mb-4">
                  <p className="text-xs text-gray-400 mb-2">SOLD BY</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-bold text-primary-700">{crop.farmer?.name?.[0]}</div>
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-white">{crop.farmer?.name}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <FiMapPin className="text-xs" />{crop.location?.district}, {crop.location?.state}
                        {crop.farmer?.rating > 0 && <><FiStar className="text-yellow-400" />{crop.farmer.rating.toFixed(1)}</>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Qty + Order */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden">
                    <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-2.5 text-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700 font-bold">-</button>
                    <span className="px-4 py-2.5 font-bold text-gray-900 dark:text-white min-w-12 text-center">{qty}</span>
                    <button onClick={() => setQty(q => Math.min(crop.quantity, q + 1))} className="px-4 py-2.5 text-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700 font-bold">+</button>
                  </div>
                  <p className="text-sm text-gray-500">Total: <span className="font-bold text-gray-900 dark:text-white">₹{(crop.price * qty).toLocaleString()}</span></p>
                </div>
                <button onClick={() => setShowOrder(true)} className="btn-primary w-full justify-center py-3">
                  <FiShoppingCart /> Place Order
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Order Modal */}
      {showOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="section-title mb-4">Delivery Address</h2>
            <div className="space-y-3">
              {[['name','Name'],['mobile','Mobile'],['address','Full Address'],['city','City'],['state','State'],['pincode','Pincode']].map(([f,l]) => (
                <input key={f} value={address[f]} onChange={e => setAddress(p => ({ ...p, [f]: e.target.value }))} placeholder={l} className="input-field" />
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowOrder(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
              <button onClick={handleOrder} disabled={ordering} className="btn-primary flex-1 justify-center">{ordering ? 'Placing...' : 'Confirm Order'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CropDetail
