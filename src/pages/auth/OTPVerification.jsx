import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { GiWheat } from 'react-icons/gi'

const OTPVerification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(60)
  const [loading, setLoading] = useState(false)
  const refs = useRef([])
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { mobile, action } = location.state || {}

  useEffect(() => {
    if (!mobile) { navigate('/login'); return }
    refs.current[0]?.focus()
    const interval = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000)
    return () => clearInterval(interval)
  }, [mobile, navigate])

  // Auto-submit when all 6 digits entered
  useEffect(() => {
    if (otp.every(d => d !== '')) handleVerify()
  }, [otp])

  const handleChange = (idx, val) => {
    if (!/^\d*$/.test(val)) return
    const newOtp = [...otp]
    newOtp[idx] = val.slice(-1)
    setOtp(newOtp)
    if (val && idx < 5) refs.current[idx + 1]?.focus()
  }

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) refs.current[idx - 1]?.focus()
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) setOtp(pasted.split(''))
  }

  const handleVerify = async () => {
    const code = otp.join('')
    if (code.length < 6) return
    setLoading(true)
    try {
      const { data } = await api.post('/auth/verify-otp', { mobile, otp: code })
      toast.success('Mobile verified successfully!')
        if (data.data?.user && data.data?.accessToken) {
          console.log('OTP Verified, user:', data.data.user)
          login(data.data.user, data.data.accessToken, data.data.refreshToken)
          toast.success('Mobile verified successfully!')
          const dash = { 
            farmer: '/farmer/dashboard', 
            buyer: '/buyer/dashboard', 
            expert: '/expert/dashboard', 
            admin: '/admin/dashboard',
            seller: '/seller/dashboard'
          }
          const target = dash[data.data.user.role] || '/'
          console.log('Navigating to:', target)
          navigate(target)
        } else {
          console.warn('User or token missing in OTP response')
          navigate('/login')
        }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
      setOtp(['', '', '', '', '', ''])
      refs.current[0]?.focus()
    } finally { setLoading(false) }
  }

  const handleResend = async () => {
    if (timer > 0) return
    try {
      await api.post('/auth/send-otp', { mobile })
      setTimer(60)
      setOtp(['', '', '', '', '', ''])
      toast.success('OTP resent!')
    } catch { toast.error('Failed to resend OTP') }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
            <span className="text-3xl">📱</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-white">Verify Mobile</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Enter the 6-digit OTP sent to<br />
            <span className="font-semibold text-gray-700 dark:text-gray-300">{mobile}</span>
          </p>
        </div>

        <div className="card">
          <div className="flex justify-center gap-3 mb-8" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input key={idx} ref={el => refs.current[idx] = el}
                value={digit} onChange={e => handleChange(idx, e.target.value)}
                onKeyDown={e => handleKeyDown(idx, e)}
                className="otp-input" maxLength={1} inputMode="numeric" />
            ))}
          </div>

          <button onClick={handleVerify} disabled={loading || otp.some(d => !d)}
            className="btn-primary w-full justify-center py-3 text-base">
            {loading ? 'Verifying...' : 'Verify OTP ✓'}
          </button>

          <div className="text-center mt-4">
            {timer > 0
              ? <p className="text-sm text-gray-500 dark:text-gray-400">Resend OTP in <span className="font-bold text-primary-600">{timer}s</span></p>
              : <button onClick={handleResend} className="text-sm text-primary-600 dark:text-primary-400 font-semibold hover:underline">Resend OTP</button>}
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
          <p className="text-xs text-yellow-700 dark:text-yellow-400 text-center">
            🛡️ Dev Mode: OTP is printed to the server console. Check your terminal!
          </p>
        </div>
      </div>
    </div>
  )
}

export default OTPVerification
