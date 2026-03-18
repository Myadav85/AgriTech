import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiSearch, FiShoppingCart } from 'react-icons/fi'

const CATEGORIES = ['All', 'fertilizer', 'pesticide', 'herbicide', 'seed', 'equipment']

const FertilizerList = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const params = {}
    if (category && category !== 'All') params.category = category
    if (search) params.search = search
    setLoading(true)
    api.get('/fertilizers', { params }).then(r => setProducts(r.data.data.fertilizers)).catch(console.error).finally(() => setLoading(false))
  }, [category, search])

  const addToCart = async (id) => {
    try {
      await api.post('/fertilizers/cart', { fertilizerId: id, quantity: 1 })
      // toast handled globally
    } catch { }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h1 className="page-title">Marketplace 🧪</h1>
            <Link to="/fertilizer/cart" className="btn-outline"><FiShoppingCart /> Cart</Link>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative flex-1 min-w-[200px]"><FiSearch className="absolute left-3 top-3.5 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-10" /></div>
            <div className="flex flex-wrap gap-2">{CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c === 'All' ? '' : c)}
                className={`px-3 py-1.5 text-xs rounded-full font-medium capitalize transition-all ${category === c || (c === 'All' && !category) ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600'}`}>{c}</button>
            ))}</div>
          </div>

          {loading
            ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="card h-56 animate-pulse bg-gray-100 dark:bg-slate-700" />)}</div>
            : products.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-3">🧪</p><p className="text-gray-400">No products found</p></div>
              : <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {products.map(p => (
                    <div key={p._id} className="card-hover group">
                      <div className="h-40 rounded-xl overflow-hidden mb-3 bg-gray-100 dark:bg-slate-700">
                        {p.images?.[0]?.url ? <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          : <div className="w-full h-full flex items-center justify-center text-4xl">🧪</div>}
                      </div>
                      <span className="badge-blue text-xs capitalize mb-2 inline-block">{p.category}</span>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-1">{p.name}</h3>
                      <p className="text-xs text-gray-400 mb-3 line-clamp-2">{p.description}</p>
                      <div className="flex justify-between items-center">
                        <div>
                          {p.govtPrice > 0 && <p className="text-xs text-gray-400 line-through">₹{p.govtPrice} (Govt)</p>}
                          <p className="font-bold text-primary-600">₹{p.marketPrice}/{p.unit}</p>
                        </div>
                        <div className="flex gap-2">
                          <Link to={`/fertilizer/${p._id}`} className="btn-ghost text-xs py-1.5 px-3">Details</Link>
                          <button onClick={() => addToCart(p._id)} className="btn-primary text-xs py-1.5 px-3"><FiShoppingCart /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>}
        </div>
      </div>
    </div>
  )
}

export default FertilizerList
