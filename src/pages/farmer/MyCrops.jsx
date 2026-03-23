import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiEdit2, FiTrash2, FiEye, FiFilter, FiX } from 'react-icons/fi'

const STATUS_CONFIG = {
  pending: { label: 'Pending Review', class: 'badge-yellow' },
  approved: { label: 'Approved', class: 'badge-green' },
  rejected: { label: 'Rejected', class: 'badge-red' },
  sold: { label: 'Sold', class: 'badge-blue' }
}

const MyCrops = () => {
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [viewingCrop, setViewingCrop] = useState(null)

  const fetchCrops = async () => {
    setLoading(true)
    try {
      const params = filter ? { status: filter } : {}
      const { data } = await api.get('/farmer/crops', { params })
      setCrops(data.data.crops)
    } catch { toast.error('Failed to load crops') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchCrops() }, [filter])

  const handleDelete = async (id) => {
    if (!confirm('Delete this crop listing?')) return
    try {
      await api.delete(`/farmer/crops/${id}`)
      toast.success('Crop deleted')
      fetchCrops()
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot delete') }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h1 className="page-title">My Crops 🌾</h1>
            <Link to="/farmer/sell-crop" className="btn-primary">+ Add Crop</Link>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-3 mb-6">
            <FiFilter className="text-gray-400" />
            <div className="flex flex-wrap gap-2">
              {['', 'pending', 'approved', 'rejected', 'sold'].map(s => (
                <button key={s} onClick={() => setFilter(s)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filter === s ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600'}`}>
                  {s ? STATUS_CONFIG[s]?.label : 'All'}
                </button>
              ))}
            </div>
          </div>

          {loading
            ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="card h-48 animate-pulse bg-gray-100 dark:bg-slate-700" />)}</div>
            : crops.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-4">🌾</p><p className="text-gray-500 dark:text-gray-400">No crops found</p><Link to="/farmer/sell-crop" className="btn-primary mt-4 inline-flex">List Your First Crop</Link></div>
              : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {crops.map(crop => {
                    const status = STATUS_CONFIG[crop.status] || STATUS_CONFIG.pending
                    return (
                      <div key={crop._id} className="card-hover group">
                        <div className="h-36 rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 mb-4">
                          {crop.images?.[0]?.url
                            ? <img src={crop.images[0].url} alt={crop.cropType} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            : <div className="w-full h-full flex items-center justify-center text-4xl">🌾</div>}
                        </div>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{crop.cropType}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{crop.quantity} {crop.unit}</p>
                          </div>
                          <span className={status.class}>{status.label}</span>
                        </div>
                        <p className="text-lg font-bold text-primary-600 mb-3">₹{crop.price}/{crop.unit}</p>
                        {crop.status === 'rejected' && crop.rejectionReason && (
                          <p className="text-xs text-red-500 mb-2">Reason: {crop.rejectionReason}</p>
                        )}
                        <div className="flex gap-2">
                          <button onClick={() => setViewingCrop(crop)} className="flex-1 btn-ghost text-xs py-2 justify-center"><FiEye /> View</button>
                          {!['sold', 'rejected'].includes(crop.status) && (
                            <Link to={`/farmer/edit-crop/${crop._id}`} className="flex-1 btn-ghost text-xs py-2 justify-center text-blue-500"><FiEdit2 /> Edit</Link>
                          )}
                          <button onClick={() => handleDelete(crop._id)} className="btn-ghost text-xs py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3"><FiTrash2 /></button>
                        </div>
                      </div>
                    )
                  })}
                </div>
          }
        </div>
      </div>

      {viewingCrop && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fade-in" onClick={() => setViewingCrop(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl animate-scale-up" onClick={e => e.stopPropagation()}>
            <div className="h-48 bg-gray-100 dark:bg-slate-700 relative">
              {viewingCrop.images?.[0]?.url 
                ? <img src={viewingCrop.images[0].url} alt="" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-6xl">🌾</div>}
              <button onClick={() => setViewingCrop(null)} className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full backdrop-blur-sm transition-all"><FiX className="w-5 h-5" /></button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{viewingCrop.cropType}</h2>
                  <p className="text-gray-500 dark:text-gray-400">{viewingCrop.variety}</p>
                </div>
                <span className={STATUS_CONFIG[viewingCrop.status]?.class || 'badge-yellow'}>
                  {STATUS_CONFIG[viewingCrop.status]?.label || 'Pending'}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-2xl">
                  <p className="text-xs text-gray-400 mb-1">Quantity</p>
                  <p className="font-bold text-gray-900 dark:text-white">{viewingCrop.quantity} {viewingCrop.unit}</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-2xl">
                  <p className="text-xs text-gray-400 mb-1">Price</p>
                  <p className="font-bold text-primary-600">₹{viewingCrop.price}/{viewingCrop.unit}</p>
                </div>
              </div>

              {viewingCrop.description && (
                <div className="mb-6">
                  <p className="text-xs text-gray-400 mb-2">Description</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{viewingCrop.description}</p>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-6">
                <span className="p-1 px-2 bg-gray-100 dark:bg-slate-700 rounded-lg">{viewingCrop.location?.district}, {viewingCrop.location?.state}</span>
                {viewingCrop.isOrganic && <span className="p-1 px-2 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg">🌿 Organic</span>}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setViewingCrop(null)} className="flex-1 btn-ghost justify-center py-3">Close</button>
                {!['sold', 'rejected'].includes(viewingCrop.status) && (
                  <Link to={`/farmer/edit-crop/${viewingCrop._id}`} className="flex-1 btn-primary justify-center py-3"><FiEdit2 /> Edit Listing</Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyCrops
