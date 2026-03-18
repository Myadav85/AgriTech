import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiEye } from 'react-icons/fi'

const CropApproval = () => {
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  const fetchCrops = async () => {
    setLoading(true)
    try { const { data } = await api.get('/admin/crops/pending'); setCrops(data.data.crops) }
    catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchCrops() }, [])

  const handleApprove = async (id) => {
    try { await api.put(`/admin/crops/${id}/approve`); toast.success('Crop approved!'); fetchCrops() }
    catch { toast.error('Failed to approve') }
  }

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:')
    if (!reason) return
    try { await api.put(`/admin/crops/${id}/reject`, { reason }); toast.success('Crop rejected'); fetchCrops() }
    catch { toast.error('Failed to reject') }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">Crop Approval ✅</h1>
          {loading ? <p className="text-gray-400">Loading...</p>
            : crops.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-3">✅</p><p className="text-gray-400">All crops reviewed!</p></div>
              : <div className="space-y-4">
                  {crops.map(crop => (
                    <div key={crop._id} className="card flex flex-col sm:flex-row gap-4">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-slate-700 flex-shrink-0">
                        {crop.images?.[0]?.url ? <img src={crop.images[0].url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🌾</div>}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{crop.cropType} {crop.variety && `(${crop.variety})`}</h3>
                            <p className="text-sm text-gray-500">by {crop.farmer?.name} · {crop.location?.district}, {crop.location?.state}</p>
                          </div>
                          <p className="font-bold text-primary-600">₹{crop.price}/{crop.unit}</p>
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{crop.quantity} {crop.unit} available · {crop.isOrganic ? '🌿 Organic' : ''}</p>
                        {crop.description && <p className="text-xs text-gray-400 mt-1">{crop.description}</p>}
                        <div className="flex gap-2 mt-3">
                          <button onClick={() => setSelected(crop)} className="btn-ghost text-xs py-2 px-3"><FiEye /> Preview</button>
                          <button onClick={() => handleApprove(crop._id)} className="btn-primary text-xs py-2 px-4"><FiCheck /> Approve</button>
                          <button onClick={() => handleReject(crop._id)} className="btn-ghost text-red-500 text-xs py-2 px-4"><FiX /> Reject</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
            {selected.images?.[0]?.url && <img src={selected.images[0].url} alt="" className="w-full h-48 object-cover rounded-xl mb-4" />}
            <h2 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">{selected.cropType}</h2>
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              {[['Farmer', selected.farmer?.name], ['Quantity', `${selected.quantity} ${selected.unit}`], ['Price', `₹${selected.price}/${selected.unit}`], ['State', selected.location?.state], ['District', selected.location?.district], ['Organic', selected.isOrganic ? 'Yes' : 'No']].map(([l, v]) => (
                <div key={l}><span className="text-gray-400">{l}:</span> <span className="font-medium text-gray-800 dark:text-white">{v}</span></div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => { handleApprove(selected._id); setSelected(null) }} className="btn-primary flex-1 justify-center"><FiCheck /> Approve</button>
              <button onClick={() => { handleReject(selected._id); setSelected(null) }} className="btn-ghost text-red-500 flex-1 justify-center"><FiX /> Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CropApproval
