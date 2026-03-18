import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import ImageUpload from '../../components/ImageUpload'
import toast from 'react-hot-toast'
import { FiInfo } from 'react-icons/fi'

const CROP_TYPES = ['Wheat', 'Rice', 'Maize', 'Soybean', 'Cotton', 'Sugarcane', 'Mustard', 'Gram', 'Groundnut', 'Sunflower', 'Potato', 'Onion', 'Tomato', 'Other']

const MSP_PRICES = { Wheat: 2275, Rice: 2183, Maize: 2090, Soybean: 4600, Cotton: 7521, Mustard: 5650, Gram: 5440 }

const SellCrop = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [form, setForm] = useState({
    cropType: '', variety: '', quantity: '', unit: 'quintal', price: '',
    description: '', isOrganic: false,
    location: { state: user?.location?.state || '', district: user?.location?.district || '', village: user?.location?.village || '' }
  })

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const mspSuggestion = MSP_PRICES[form.cropType]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.cropType || !form.quantity || !form.price) return toast.error('Fill all required fields')
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v))
      files.forEach(f => fd.append('images', f))
      await api.post('/farmer/crops', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Crop listed! Awaiting admin approval.')
      navigate('/farmer/my-crops')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to list crop') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-3xl mx-auto animate-fade-in">
          <h1 className="page-title mb-2">List Your Crop 🌾</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Fill the details to list your crop for buyers</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card space-y-5">
              <h2 className="section-title">Crop Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Crop Type *</label>
                  <select value={form.cropType} onChange={e => update('cropType', e.target.value)} className="input-field">
                    <option value="">Select Crop</option>
                    {CROP_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Variety</label>
                  <input value={form.variety} onChange={e => update('variety', e.target.value)} placeholder="e.g., Sona Moti, HYV 2" className="input-field" />
                </div>
              </div>

              {mspSuggestion && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-400">
                  <FiInfo /> MSP for {form.cropType}: <strong>₹{mspSuggestion}/quintal</strong> — consider pricing near this for better sales
                </div>
              )}

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">Quantity *</label>
                  <input value={form.quantity} onChange={e => update('quantity', e.target.value)} type="number" min="1" placeholder="Amount" className="input-field" />
                </div>
                <div>
                  <label className="label">Unit</label>
                  <select value={form.unit} onChange={e => update('unit', e.target.value)} className="input-field">
                    {['kg', 'quintal', 'ton', 'litre'].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Price (₹/{form.unit}) *</label>
                  <input value={form.price} onChange={e => update('price', e.target.value)} type="number" min="0" placeholder="Your price" className="input-field" />
                </div>
              </div>

              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={3} placeholder="Quality, grade, any special details..." className="input-field resize-none" />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isOrganic} onChange={e => update('isOrganic', e.target.checked)} className="w-5 h-5 rounded accent-primary-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">🌿 Organically grown crop</span>
              </label>
            </div>

            <div className="card">
              <ImageUpload onFilesChange={setFiles} maxFiles={5} label="Crop Photos (up to 5)" />
            </div>

            <div className="card space-y-4">
              <h2 className="section-title">Location</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {['state', 'district', 'village'].map(field => (
                  <div key={field}>
                    <label className="label capitalize">{field} {field !== 'village' && '*'}</label>
                    <input value={form.location[field]} onChange={e => setForm(p => ({ ...p, location: { ...p.location, [field]: e.target.value } }))}
                      placeholder={`Enter ${field}`} className="input-field" />
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-4 text-base">
              {loading ? 'Listing Crop...' : '✅ Submit for Approval'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default SellCrop
