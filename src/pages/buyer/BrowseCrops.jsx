import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiSearch, FiFilter, FiGrid, FiList } from 'react-icons/fi'

const CROP_TYPES = ['All', 'Wheat', 'Rice', 'Maize', 'Soybean', 'Cotton', 'Mustard', 'Gram', 'Potato', 'Onion']

const BrowseCrops = () => {
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('grid')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filters, setFilters] = useState({ cropType: '', minPrice: '', maxPrice: '', state: '', organic: false, search: '' })
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const navigate = useNavigate()

  const fetchCrops = useCallback(async () => {
    setLoading(true)
    const params = { page, limit: 12, ...filters }
    if (!params.cropType || params.cropType === 'All') delete params.cropType
    if (!params.minPrice) delete params.minPrice
    if (!params.maxPrice) delete params.maxPrice
    if (!params.state) delete params.state
    if (!params.organic) delete params.organic
    try {
      const { data } = await api.get('/buyer/crops', { params })
      setCrops(data.data.crops)
      setTotal(data.data.total)
    } catch { } finally { setLoading(false) }
  }, [filters, page])

  useEffect(() => { fetchCrops() }, [fetchCrops])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h1 className="page-title">Browse Crops 🌾</h1>
            <div className="flex gap-2">
              <button onClick={() => setView('grid')} className={`p-2 rounded-lg ${view === 'grid' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}><FiGrid /></button>
              <button onClick={() => setView('list')} className={`p-2 rounded-lg ${view === 'list' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}><FiList /></button>
            </div>
          </div>

          {/* Filters */}
          <div className="card mb-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[160px]">
                <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} placeholder="Search crops..." className="input-field pl-10" />
              </div>
              <input value={filters.state} onChange={e => setFilters(p => ({ ...p, state: e.target.value }))} placeholder="State" className="input-field w-32" />
              <input value={filters.minPrice} onChange={e => setFilters(p => ({ ...p, minPrice: e.target.value }))} placeholder="Min ₹" type="number" className="input-field w-28" />
              <input value={filters.maxPrice} onChange={e => setFilters(p => ({ ...p, maxPrice: e.target.value }))} placeholder="Max ₹" type="number" className="input-field w-28" />
              <label className="flex items-center gap-2 cursor-pointer px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                <input type="checkbox" checked={filters.organic} onChange={e => setFilters(p => ({ ...p, organic: e.target.checked }))} className="accent-primary-600" />
                <span className="text-sm text-green-700 dark:text-green-400 font-medium">🌿 Organic</span>
              </label>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {CROP_TYPES.map(c => (
                <button key={c} onClick={() => setFilters(p => ({ ...p, cropType: c }))}
                  className={`px-3 py-1.5 text-xs rounded-full font-medium transition-all ${filters.cropType === c || (c === 'All' && !filters.cropType) ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300'}`}>{c}</button>
              ))}
            </div>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{total} crops found</p>

          {loading
            ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="card h-56 animate-pulse bg-gray-100 dark:bg-slate-700" />)}</div>
            : crops.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-3">🌾</p><p className="text-gray-400">No crops match your filters</p></div>
              : <div className={view === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-3'}>
                  {crops.map(crop => (
                    <Link key={crop._id} to={`/buyer/crops/${crop._id}`} className="card-hover group block">
                      <div className="h-40 rounded-xl overflow-hidden mb-3 bg-gray-100 dark:bg-slate-700">
                        {crop.images?.[0]?.url ? <img src={crop.images[0].url} alt={crop.cropType} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          : <div className="w-full h-full flex items-center justify-center text-4xl">🌾</div>}
                      </div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">{crop.cropType}</h3>
                          <p className="text-xs text-gray-400">by {crop.farmer?.name} · {crop.location?.state}</p>
                        </div>
                        {crop.isOrganic && <span className="badge-green text-xs">🌿</span>}
                      </div>
                      <div className="flex justify-between items-end mt-2">
                        <div><p className="text-lg font-bold text-primary-600">₹{crop.price}/{crop.unit}</p><p className="text-xs text-gray-400">{crop.quantity} {crop.unit} avail.</p></div>
                      </div>
                    </Link>
                  ))}
                </div>
          }
        </div>
      </div>
    </div>
  )
}

export default BrowseCrops
