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
      login(data.data.user, data.data.accessToken, data.data.refreshToken)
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
