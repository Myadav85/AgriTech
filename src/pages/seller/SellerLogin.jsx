import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Store, Eye, EyeOff, Sprout } from 'lucide-react'

const SellerLogin = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', mobile: '', password: '', loginType: 'email' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { password: form.password }
      if (form.loginType === 'email') payload.email = form.email
      else payload.mobile = form.mobile
      const { data } = await api.post('/auth/login', payload)
      if (data.data.user.role !== 'seller') {
        toast.error('This account is not a seller account. Please use the correct login.')
        return
      }
      login(data.data.user, data.data.accessToken, data.data.refreshToken)
      toast.success('Welcome back, Dukandar! 🏪')
      navigate('/seller/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="seller-auth-page">
      <div className="seller-auth-card">
        {/* Logo */}
        <div className="seller-auth-logo">
          <div className="seller-auth-logo-icon">
            <Sprout size={28} />
          </div>
          <h1>Krishi Seed Store</h1>
          <p>Dukandar Panel — Seller Login</p>
        </div>

        <form onSubmit={handleSubmit} className="seller-auth-form">
          {/* Toggle Email / Mobile */}
          <div className="seller-auth-toggle">
            <button
              type="button"
              className={form.loginType === 'email' ? 'active' : ''}
              onClick={() => setForm(p => ({ ...p, loginType: 'email' }))}
            >Email</button>
            <button
              type="button"
              className={form.loginType === 'mobile' ? 'active' : ''}
              onClick={() => setForm(p => ({ ...p, loginType: 'mobile' }))}
            >Mobile</button>
          </div>

          {form.loginType === 'email' ? (
            <div className="seller-form-group">
              <label>Email Address</label>
              <input
                name="email" type="email" value={form.email}
                onChange={handleChange} placeholder="your@email.com" required
              />
            </div>
          ) : (
            <div className="seller-form-group">
              <label>Mobile Number</label>
              <input
                name="mobile" type="tel" value={form.mobile}
                onChange={handleChange} placeholder="10-digit mobile number" required
              />
            </div>
          )}

          <div className="seller-form-group">
            <label>Password</label>
            <div className="seller-pass-wrap">
              <input
                name="password" type={showPass ? 'text' : 'password'}
                value={form.password} onChange={handleChange} placeholder="••••••••" required
              />
              <button type="button" onClick={() => setShowPass(p => !p)}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="seller-auth-btn" disabled={loading}>
            {loading ? <span className="seller-btn-loader" /> : <><Store size={16} /> Login to Dashboard</>}
          </button>
        </form>

        <p className="seller-auth-footer">
          New seller? <Link to="/seller/register">Register your shop →</Link>
        </p>
        <p className="seller-auth-footer">
          <Link to="/">← Back to Home</Link>
        </p>
      </div>
    </div>
  )
}

export default SellerLogin
