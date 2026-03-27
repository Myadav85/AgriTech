import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiSave, FiUser, FiMapPin, FiPhone, FiMail, FiAward, FiDollarSign, FiBookOpen, FiCamera, FiCheck } from 'react-icons/fi'

const SPECIALIZATIONS = [
  'Agronomy', 'Horticulture', 'Plant Pathology', 'Soil Science',
  'Entomology', 'Agricultural Engineering', 'Animal Husbandry',
  'Organic Farming', 'Seed Technology', 'Water Management',
  'Crop Protection', 'Agricultural Economics', 'Floriculture',
  'Vegetable Science', 'Fruit Science'
]

const STATES = [
  'Andhra Pradesh', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka',
  'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal',
  'Chhattisgarh', 'Jharkhand', 'Odisha', 'Kerala', 'Assam'
]

const ExpertProfile = () => {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    specialization: '',
    experience: '',
    consultationFee: '',
    mobile: '',
    email: '',
    location: { state: '', district: '', village: '' },
    bio: ''
  })

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        specialization: user.specialization || '',
        experience: user.experience || '',
        consultationFee: user.consultationFee || '',
        mobile: user.mobile || '',
        email: user.email || '',
        location: {
          state: user.location?.state || '',
          district: user.location?.district || '',
          village: user.location?.village || ''
        },
        bio: user.bio || ''
      })
    }
  }, [user])

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const updateLocation = (field, value) => setForm(prev => ({ ...prev, location: { ...prev.location, [field]: value } }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Name is required')
    if (!form.specialization) return toast.error('Specialization is required')
    if (!form.experience || form.experience < 0) return toast.error('Valid experience is required')

    setLoading(true)
    try {
      const { data } = await api.put('/expert/profile', form)
      toast.success('Profile updated successfully! ✅')
      if (updateUser) updateUser(data.data.user)
      navigate('/expert/dashboard')
    } catch (err) {
      const msg = err.response?.data?.errors?.join(', ') || err.response?.data?.message || 'Failed to update profile'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-4xl mx-auto animate-fade-in">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Expert Profile 👨‍⚕️</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Complete your profile so farmers can find and book you</p>
          </div>

          {/* Verification Status Banner */}
          <div className={`mb-6 rounded-xl p-4 flex items-center gap-3 ${
            user?.isVerified 
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
              : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
          }`}>
            {user?.isVerified ? (
              <>
                <FiCheck className="text-green-500 text-xl flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-300">Profile Verified ✅</p>
                  <p className="text-xs text-green-600 dark:text-green-400">Your profile is visible to farmers and they can book consultations.</p>
                </div>
              </>
            ) : (
              <>
                <FiAward className="text-amber-500 text-xl flex-shrink-0" />
                <div>
                  <p className="font-semibold text-amber-800 dark:text-amber-300">Verification Pending</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">Fill all required fields (specialization, experience, fee). Profile will be auto-verified once completed.</p>
                </div>
              </>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Profile Photo & Basic Info */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <FiUser className="text-primary-500" /> Basic Information
              </h2>

              <div className="flex items-center gap-5 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-3xl font-bold text-white flex-shrink-0 relative group">
                  {user?.profilePhoto 
                    ? <img src={user.profilePhoto} alt="" className="w-20 h-20 rounded-2xl object-cover" />
                    : user?.name?.[0]?.toUpperCase() || 'E'
                  }
                  <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    <FiCamera className="text-white text-lg" />
                  </div>
                </div>
                <div>
                  <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.name || 'Expert'}</p>
                  <p className="text-sm text-gray-400">Role: <span className="text-emerald-500 font-semibold">Agricultural Expert</span></p>
                  <p className="text-xs text-gray-400 mt-0.5">Joined: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '-'}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name *</label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Dr. Your Name" className="input-field pl-10" required />
                  </div>
                </div>
                <div>
                  <label className="label">Mobile</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={form.mobile} onChange={e => update('mobile', e.target.value)} placeholder="Mobile number" className="input-field pl-10" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Email</label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={form.email} onChange={e => update('email', e.target.value)} placeholder="email@example.com" className="input-field pl-10" type="email" />
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <FiBookOpen className="text-blue-500" /> Professional Details
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Specialization *</label>
                  <select value={form.specialization} onChange={e => update('specialization', e.target.value)} className="input-field" required>
                    <option value="">Select Specialization</option>
                    {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Experience (years) *</label>
                  <div className="relative">
                    <FiAward className="absolute left-3 top-3.5 text-gray-400" />
                    <input type="number" value={form.experience} onChange={e => update('experience', e.target.value === '' ? '' : Number(e.target.value))} min="0" max="50" className="input-field pl-10" required />
                  </div>
                </div>
                <div>
                  <label className="label">Consultation Fee (₹/session) *</label>
                  <div className="relative">
                    <FiDollarSign className="absolute left-3 top-3.5 text-gray-400" />
                    <input type="number" value={form.consultationFee} onChange={e => update('consultationFee', e.target.value === '' ? '' : Number(e.target.value))} min="0" className="input-field pl-10" placeholder="0 for free" />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Enter 0 if you want free consultations</p>
                </div>
                <div>
                  <label className="label">Bio / About</label>
                  <textarea value={form.bio} onChange={e => update('bio', e.target.value)} rows={3} placeholder="Tell farmers about your expertise, education, achievements..." className="input-field resize-none" maxLength={500} />
                  <p className="text-xs text-gray-400 mt-1 text-right">{form.bio?.length || 0}/500</p>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <FiMapPin className="text-red-500" /> Location
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="label">State</label>
                  <select value={form.location.state} onChange={e => updateLocation('state', e.target.value)} className="input-field">
                    <option value="">Select State</option>
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">District</label>
                  <input value={form.location.district} onChange={e => updateLocation('district', e.target.value)} placeholder="District" className="input-field" />
                </div>
                <div>
                  <label className="label">Village/City</label>
                  <input value={form.location.village} onChange={e => updateLocation('village', e.target.value)} placeholder="Village or City" className="input-field" />
                </div>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} className="w-full py-4 rounded-xl text-white font-bold text-lg bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? (
                <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
              ) : (
                <><FiSave /> Save Profile</>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  )
}

export default ExpertProfile
