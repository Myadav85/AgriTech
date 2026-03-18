import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiShoppingCart } from 'react-icons/fi'
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ProductDetail = () => {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get(`/fertilizers/${id}`).then(r => setProduct(r.data.data.fertilizer)).catch(console.error).finally(() => setLoading(false))
  }, [id])

  const addToCart = async () => {
    try {
      await api.post('/fertilizers/cart', { fertilizerId: id, quantity: 1 })
      toast.success('Added to cart!')
    } catch { toast.error('Failed to add to cart') }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-5xl mx-auto animate-fade-in">
          {product && (
            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <div className="h-64 rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-700 mb-4">
                  {product.images?.[0]?.url ? <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-6xl">🧪</div>}
                </div>
                {/* Price comparison chart */}
                {product.govtPrice > 0 && (
                  <div className="card">
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Price Comparison</h3>
                    <ResponsiveContainer width="100%" height={140}>
                      <BarChart data={[{ name: 'Govt Price', price: product.govtPrice }, { name: 'Market Price', price: product.marketPrice }]}>
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => [`₹${v}`, 'Price']} />
                        <Bar dataKey="price" fill="#22c55e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <p className="text-xs text-green-600 dark:text-green-400 text-center">You save ₹{product.marketPrice - product.govtPrice} vs govt price!</p>
                  </div>
                )}
              </div>
              <div>
                <span className="badge-blue text-xs capitalize mb-2 inline-block">{product.category}</span>
                <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-white mb-2">{product.name}</h1>
                {product.brand && <p className="text-gray-400 text-sm mb-3">by {product.brand}</p>}
                <p className="text-2xl font-bold text-primary-600 mb-1">₹{product.marketPrice}/{product.unit}</p>
                {product.govtPrice > 0 && <p className="text-sm text-gray-400 line-through mb-4">Govt Price: ₹{product.govtPrice}</p>}
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{product.description}</p>

                {product.specifications?.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Specifications</h3>
                    <div className="space-y-1">{product.specifications.map((s, i) => (
                      <div key={i} className="flex justify-between text-sm py-1.5 border-b border-gray-100 dark:border-slate-700">
                        <span className="text-gray-500">{s.key}</span><span className="font-medium text-gray-800 dark:text-white">{s.value}</span>
                      </div>
                    ))}</div>
                  </div>
                )}

                {product.suitableCrops?.length > 0 && (
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Suitable for</h3>
                    <div className="flex flex-wrap gap-2">{product.suitableCrops.map(c => <span key={c} className="badge-green text-xs">{c}</span>)}</div>
                  </div>
                )}

                <p className="text-sm text-gray-500 mb-4">Stock: {product.stock} {product.unit}</p>
                <button onClick={addToCart} disabled={product.stock === 0} className="btn-primary w-full justify-center py-3">
                  <FiShoppingCart /> {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
