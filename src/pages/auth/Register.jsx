import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiUser, FiPhone, FiMail, FiLock, FiEye, FiEyeOff, FiChevronRight, FiChevronLeft } from 'react-icons/fi'
import { GiWheat } from 'react-icons/gi'

const ROLES = [
  { value: 'farmer', label: '🌾 Farmer', desc: 'Sell crops, detect diseases, consult experts', color: 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' },
  { value: 'buyer', label: '🛒 Buyer', desc: 'Browse & purchase directly from farmers', color: 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' },
  { value: 'expert', label: '👨‍🔬 Expert', desc: 'Provide agricultural consultation', color: 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' },
  { value: 'seller', label: '🏪 Seller (Dukandar)', desc: 'Manage your seed store & sell products', color: 'border-green-400 bg-green-50 dark:bg-green-900/20' }
]

const STATES = ['Andhra Pradesh', 'Bihar', 'Gujarat', 'Haryana', 'Karnataka', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal']

const LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'hi', name: 'हिंदी' }, { code: 'mr', name: 'मराठी' },
  { code: 'gu', name: 'ગુજરાતી' }, { code: 'pa', name: 'ਪੰਜਾਬੀ' }, { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' }, { code: 'kn', name: 'ಕನ್ನಡ' }, { code: 'bn', name: 'বাংলা' }
]

const Register = () => {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', mobile: '', email: '', password: '', role: '', language: 'en', location: { state: '', district: '', village: '' } })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))
  const updateLocation = (field, value) => setForm(prev => ({ ...prev, location: { ...prev.location, [field]: value } }))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      // Clean empty strings — sirf real values bhejo backend ko
      const payload = {
        name: form.name.trim(),
        role: form.role,
        password: form.password,
        language: form.language,
        location: form.location,
        ...(form.mobile.trim() && { mobile: form.mobile.trim() }),
        ...(form.email.trim() && { email: form.email.trim().toLowerCase() }),
      }

      if (!payload.mobile && !payload.email) {
        toast.error('Mobile number ya email mein se ek zaroor dalo')
        setLoading(false)
        return
      }

      await api.post('/auth/register', payload)

      if (payload.mobile) {
        await api.post('/auth/send-otp', { mobile: payload.mobile })
        toast.success('Registration successful! OTP bheja gaya mobile pe.')
        navigate('/verify-otp', { state: { mobile: payload.mobile, action: 'register' } })
      } else {
        toast.success('Registration successful! Ab login karo.')
        navigate('/login')
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Registration failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
            <GiWheat className="text-3xl text-primary-600" />
          </div>
          <h1 className="text-3xl font-heading font-bold text-gray-900 dark:text-white">Join AgriTech</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Create your account in 3 easy steps</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${s < step ? 'bg-primary-600 text-white' : s === step ? 'bg-primary-500 text-white ring-4 ring-primary-200 dark:ring-primary-900' : 'bg-gray-200 dark:bg-slate-700 text-gray-400'}`}>
                {s < step ? '✓' : s}
              </div>
              {s < 3 && <div className={`w-12 h-1 rounded ${s < step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-slate-700'}`} />}
            </div>
          ))}
        </div>

        <div className="card">
          {/* Step 1 - Role Selection */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="section-title">Select Your Role</h2>
              <div className="space-y-3">
                {ROLES.map(role => (
                  <button key={role.value} onClick={() => update('role', role.value)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${form.role === role.value ? role.color + ' border-opacity-100' : 'border-gray-200 dark:border-slate-600 hover:border-gray-300'}`}>
                    <p className="font-semibold text-gray-800 dark:text-white">{role.label}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{role.desc}</p>
                  </button>
                ))}
              </div>
              <button onClick={() => form.role && setStep(2)} disabled={!form.role}
                className="btn-primary w-full justify-center mt-4">Next <FiChevronRight /></button>
            </div>
          )}

          {/* Step 2 - Personal Info */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="section-title">Personal Information</h2>
              <div>
                <label className="label">Full Name *</label>
                <div className="relative"><FiUser className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Your full name" className="input-field pl-10" /></div>
              </div>
              <div>
                <label className="label">Mobile Number <span className="text-xs text-gray-400">(Mobile ya Email mein se ek *)</span></label>
                <div className="relative"><FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.mobile} onChange={e => update('mobile', e.target.value)} placeholder="10-digit mobile" className="input-field pl-10" maxLength={10} /></div>
              </div>
              <div>
                <label className="label">Email <span className="text-xs text-gray-400">(Mobile na ho toh Email *)</span></label>
                <div className="relative"><FiMail className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.email} onChange={e => update('email', e.target.value)} type="email" placeholder="email@example.com" className="input-field pl-10" /></div>
              </div>
              <div>
                <label className="label">Password *</label>
                <div className="relative"><FiLock className="absolute left-3 top-3.5 text-gray-400" />
                  <input value={form.password} onChange={e => update('password', e.target.value)} type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" className="input-field pl-10 pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3.5 text-gray-400"><FiEye /></button></div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-ghost flex-1 justify-center"><FiChevronLeft /> Back</button>
                <button onClick={() => form.name && (form.mobile || form.email) && form.password && setStep(3)} className="btn-primary flex-1 justify-center">Next <FiChevronRight /></button>
              </div>
            </div>
          )}

          {/* Step 3 - Location & Language */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="section-title">Location & Language</h2>
              <div>
                <label className="label">State</label>
                <select value={form.location.state} onChange={e => updateLocation('state', e.target.value)} className="input-field">
                  <option value="">Select State</option>
                  {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">District</label>
                <input value={form.location.district} onChange={e => updateLocation('district', e.target.value)} placeholder="Your district" className="input-field" />
              </div>
              <div>
                <label className="label">Village (Optional)</label>
                <input value={form.location.village} onChange={e => updateLocation('village', e.target.value)} placeholder="Village name" className="input-field" />
              </div>
              <div>
                <label className="label">Preferred Language</label>
                <select value={form.language} onChange={e => update('language', e.target.value)} className="input-field">
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-ghost flex-1 justify-center"><FiChevronLeft /> Back</button>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary flex-1 justify-center">
                  {loading ? 'Creating...' : 'Create Account 🎉'}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">Sign in</Link>
        </p>

        {/* Divider */}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
          <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">OR</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
        </div>

        {/* Google Sign-Up */}
        <button
          type="button"
          onClick={() => {
            if (!form.role) return toast.error('Please select a role above first!');
            window.location.href = `http://localhost:5000/api/auth/google?role=${form.role}`
          }}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm"
        >
          <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  )
}

export default Register
