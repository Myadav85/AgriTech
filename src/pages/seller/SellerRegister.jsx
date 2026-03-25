import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Store, Eye, EyeOff, Sprout, User, Phone, Mail, Lock } from 'lucide-react'

const SellerRegister = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', shopName: '', email: '', mobile: '', password: '', confirmPassword: '', contactType: 'email'
  })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const payload = { name: form.name, password: form.password, role: 'seller' }
      if (form.contactType === 'email') payload.email = form.email
      else payload.mobile = form.mobile
      const { data } = await api.post('/auth/register', payload)
      // Update shopName via profile endpoint after registration
      if (form.shopName) {
        const formData = new FormData()
        formData.append('shopName', form.shopName)
        await api.put('/seller/profile', formData, {
          headers: {
            'Authorization': `Bearer ${data.data.accessToken}`,
            'Content-Type': 'multipart/form-data'
          }
        })
      }
      login(data.data.user, data.data.accessToken, data.data.refreshToken)
      toast.success('Shop registered successfully! 🏪')
      navigate('/seller/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="seller-auth-page">
      <div className="seller-auth-card seller-auth-card--wide">
        <div className="seller-auth-logo">
          <div className="seller-auth-logo-icon">
            <Sprout size={28} />
          </div>
          <h1>Krishi Seed Store</h1>
          <p>Register Your Shop — Dukandar Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="seller-auth-form">
          <div className="seller-form-row">
            <div className="seller-form-group">
              <label><User size={13} /> Your Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" required />
            </div>
            <div className="seller-form-group">
              <label><Store size={13} /> Shop Name</label>
              <input name="shopName" value={form.shopName} onChange={handleChange} placeholder="Ramesh Seed Store" required />
            </div>
          </div>

          {/* Contact Toggle */}
          <div className="seller-auth-toggle">
            <button type="button" className={form.contactType === 'email' ? 'active' : ''}
              onClick={() => setForm(p => ({ ...p, contactType: 'email' }))}>
              <Mail size={13} /> Email
            </button>
            <button type="button" className={form.contactType === 'mobile' ? 'active' : ''}
              onClick={() => setForm(p => ({ ...p, contactType: 'mobile' }))}>
              <Phone size={13} /> Mobile
            </button>
          </div>

          {form.contactType === 'email' ? (
            <div className="seller-form-group">
              <label>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="your@email.com" required />
            </div>
          ) : (
            <div className="seller-form-group">
              <label>Mobile Number</label>
              <input name="mobile" type="tel" value={form.mobile} onChange={handleChange} placeholder="10-digit mobile" required />
            </div>
          )}

          <div className="seller-form-row">
            <div className="seller-form-group">
              <label><Lock size={13} /> Password</label>
              <div className="seller-pass-wrap">
                <input name="password" type={showPass ? 'text' : 'password'}
                  value={form.password} onChange={handleChange} placeholder="Min 6 characters" required />
                <button type="button" onClick={() => setShowPass(p => !p)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="seller-form-group">
              <label><Lock size={13} /> Confirm Password</label>
              <input name="confirmPassword" type="password"
                value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" required />
            </div>
          </div>

          <button type="submit" className="seller-auth-btn" disabled={loading}>
            {loading ? <span className="seller-btn-loader" /> : <><Store size={16} /> Create My Shop</>}
          </button>
        </form>

        <p className="seller-auth-footer">
          Already have a shop? <Link to="/seller/login">Login →</Link>
        </p>
      </div>
    </div>
  )
}

export default SellerRegister
