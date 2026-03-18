import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import ImageUpload from '../../components/ImageUpload'
import toast from 'react-hot-toast'
import { FiSave, FiUser } from 'react-icons/fi'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '', mobile: user?.mobile || '', email: user?.email || '',
    language: user?.language || 'en', specialization: user?.specialization || '',
    experience: user?.experience || 0, consultationFee: user?.consultationFee || 0,
    location: user?.location || { state: '', district: '', village: '' },
    bankDetails: user?.bankDetails || { accountNumber: '', ifscCode: '', bankName: '', accountHolderName: '' }
  })
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])

  const update = (field, val) => setForm(p => ({ ...p, [field]: val }))

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v))
      if (files[0]) fd.append('profilePhoto', files[0])
      const { data } = await api.put(`/${user.role}/profile`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser(data.data?.user || form)
      toast.success('Profile updated!')
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-3xl mx-auto animate-fade-in">
          <h1 className="page-title mb-8">My Profile 👤</h1>
          <form onSubmit={handleSave} className="space-y-6">
            {/* Photo */}
            <div className="card">
              <div className="flex items-center gap-6 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
                  {user?.profilePhoto ? <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                    : <span className="text-3xl font-bold text-primary-700">{user?.name?.[0]?.toUpperCase()}</span>}
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.name}</p>
                  <span className="badge-green capitalize">{user?.role}</span>
                </div>
              </div>
              <ImageUpload onFilesChange={setFiles} maxFiles={1} label="Change Profile Photo" />
            </div>

            {/* Personal Info */}
            <div className="card space-y-4">
              <h2 className="section-title">Personal Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Full Name</label><input value={form.name} onChange={e => update('name', e.target.value)} className="input-field" /></div>
                <div><label className="label">Mobile</label><input value={form.mobile} className="input-field bg-gray-50 dark:bg-slate-700/50" readOnly /></div>
                <div><label className="label">Email</label><input value={form.email} onChange={e => update('email', e.target.value)} type="email" className="input-field" /></div>
                <div><label className="label">Language</label>
                  <select value={form.language} onChange={e => update('language', e.target.value)} className="input-field">
                    {[['en','English'],['hi','हिंदी'],['mr','मराठी'],['gu','ગુજરાતી'],['pa','ਪੰਜਾਬੀ'],['ta','தமிழ்'],['te','తెలుగు']].map(([c,n]) => <option key={c} value={c}>{n}</option>)}
                  </select>
                </div>
              </div>
              {user?.role === 'expert' && (
                <div className="grid sm:grid-cols-3 gap-4">
                  <div><label className="label">Specialization</label><input value={form.specialization} onChange={e => update('specialization', e.target.value)} placeholder="e.g., Agronomy" className="input-field" /></div>
                  <div><label className="label">Experience (yrs)</label><input value={form.experience} onChange={e => update('experience', e.target.value)} type="number" className="input-field" /></div>
                  <div><label className="label">Consultation Fee (₹)</label><input value={form.consultationFee} onChange={e => update('consultationFee', e.target.value)} type="number" className="input-field" /></div>
                </div>
              )}
            </div>

            {/* Location */}
            <div className="card space-y-4">
              <h2 className="section-title">Location</h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {['state', 'district', 'village'].map(field => (
                  <div key={field}><label className="label capitalize">{field}</label>
                    <input value={form.location[field]} onChange={e => setForm(p => ({ ...p, location: { ...p.location, [field]: e.target.value } }))} className="input-field" /></div>
                ))}
              </div>
            </div>

            {/* Bank Details (Farmer) */}
            {user?.role === 'farmer' && (
              <div className="card space-y-4">
                <h2 className="section-title">Bank Details (for payments)</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[['accountHolderName','Account Holder Name'],['accountNumber','Account Number'],['ifscCode','IFSC Code'],['bankName','Bank Name']].map(([f, l]) => (
                    <div key={f}><label className="label">{l}</label>
                      <input value={form.bankDetails[f]} onChange={e => setForm(p => ({ ...p, bankDetails: { ...p.bankDetails, [f]: e.target.value } }))} className="input-field" /></div>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Profile
