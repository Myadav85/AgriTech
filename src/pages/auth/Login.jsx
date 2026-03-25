import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiMail, FiPhone, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'
import { GiWheat } from 'react-icons/gi'

const ROLES = [
  { value: 'farmer', label: '🌾 Farmer (किसान)', desc: 'Sell crops & access services' },
  { value: 'buyer', label: '🛒 Buyer (खरीदार)', desc: 'Browse & purchase crops' },
  { value: 'expert', label: '👨‍🔬 Expert (विशेषज्ञ)', desc: 'Provide agricultural consultation' },
  { value: 'seller', label: '🏪 Seller (दुकानदार)', desc: 'Manage your seed store & products' },
  { value: 'admin', label: '⚙️ Admin', desc: 'Platform management' }
]

const Login = () => {
  const [loginType, setLoginType] = useState('password') // 'password' | 'otp'
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', { mobile: mobile || undefined, email: email || undefined, password })
      login(data.data.user)
      toast.success(`Welcome back, ${data.data.user.name}!`)
      const dash = {
        farmer: '/farmer/dashboard',
        buyer: '/buyer/dashboard',
        expert: '/expert/dashboard',
        admin: '/admin/dashboard',
        seller: '/seller/dashboard'
      }
      navigate(dash[data.data.user.role] || '/')
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed') }
    finally { setLoading(false) }
  }

  const handleSendOTP = async () => {
    if (!mobile) return toast.error('Enter mobile number')
    setLoading(true)
    try {
      await api.post('/auth/send-otp', { mobile })
      setOtpSent(true)
      navigate('/verify-otp', { state: { mobile, action: 'login' } })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send OTP') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-slate-900">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
              <GiWheat className="text-3xl text-primary-600" />
            </div>
            <h1 className="text-3xl font-heading font-bold text-gray-900 dark:text-white">Welcome Back</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Sign in to your AgriTech account</p>
          </div>

          {/* Login type toggle */}
          <div className="flex bg-gray-100 dark:bg-slate-700 rounded-xl p-1 mb-6">
            {['password', 'otp'].map(type => (
              <button key={type} onClick={() => setLoginType(type)}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${loginType === type ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400'}`}>
                {type === 'password' ? '🔒 Password' : '📱 OTP'}
              </button>
            ))}
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-4">
            {loginType === 'password' ? (
              <>
                <div>
                  <label className="label">Mobile or Email</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={mobile} onChange={e => setMobile(e.target.value)} placeholder="9876543210"
                      className="input-field pl-10" />
                  </div>
                  <div className="relative mt-3">
                    <FiMail className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Or email address" type="email"
                      className="input-field pl-10" />
                  </div>
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={password} onChange={e => setPassword(e.target.value)} type={showPass ? 'text' : 'password'}
                      placeholder="Enter password" className="input-field pl-10 pr-10" required />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600">
                      {showPass ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="label">Mobile Number</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-3.5 text-gray-400" />
                    <input value={mobile} onChange={e => setMobile(e.target.value)} placeholder="10-digit mobile"
                      className="input-field pl-10" maxLength={10} />
                  </div>
                </div>
                <button type="button" onClick={handleSendOTP} disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </>
            )}
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">Register here</Link>
          </p>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-slate-600" />
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={() => {
              const role = document.querySelector('select')?.value || 'farmer';
              if (!role) return toast.error('Please select a role first');
              window.location.href = `http://localhost:5000/api/auth/google?role=${role}`
            }}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all text-sm font-semibold text-gray-700 dark:text-gray-200 shadow-sm"
          >
            <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>

      {/* Right - Visual */}
      <div className="hidden lg:flex flex-1 gradient-green items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white" style={{
              width: `${100 + i * 50}px`, height: `${100 + i * 50}px`,
              top: `${Math.random() * 80}%`, left: `${Math.random() * 80}%`,
              opacity: 0.1 + i * 0.05
            }} />
          ))}
        </div>
        <div className="relative text-center text-white">
          <div className="text-8xl mb-6">🌾</div>
          <h2 className="text-4xl font-heading font-bold mb-4">किसान की ताकत</h2>
          <p className="text-xl text-green-100 mb-8">Empowering farmers with technology</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {['10,000+ Farmers', '500+ Experts', '₹50Cr+ Sales', '50+ Districts'].map(stat => (
              <div key={stat} className="bg-white/20 backdrop-blur rounded-xl px-4 py-3 font-semibold">{stat}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
