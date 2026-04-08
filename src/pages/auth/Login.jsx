import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

const ROLES = [
  { value: 'farmer', emoji: '🌾', label: 'Farmer', hindi: 'किसान', color: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
  { value: 'buyer', emoji: '🛒', label: 'Buyer', hindi: 'खरीदार', color: '#0284c7', bg: '#f0f9ff', border: '#7dd3fc' },
  { value: 'expert', emoji: '👨‍🔬', label: 'Expert', hindi: 'विशेषज्ञ', color: '#7c3aed', bg: '#faf5ff', border: '#c4b5fd' },
  { value: 'seller', emoji: '🏪', label: 'Seller', hindi: 'दुकानदार', color: '#d97706', bg: '#fffbeb', border: '#fcd34d' },
]

const EyeIcon = ({ open }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
)

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

const LeafPattern = () => (
  <svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, opacity: 0.04 }}>
    <defs>
      <pattern id="leaves" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M20 40 Q30 10 40 20 Q50 10 60 40 Q50 70 40 60 Q30 70 20 40Z" fill="#16a34a" />
        <path d="M10 10 Q15 2 20 8 Q25 2 30 10 Q25 18 20 15 Q15 18 10 10Z" fill="#16a34a" transform="rotate(45 20 20) translate(-5 -5)" />
        <path d="M50 60 Q58 52 65 58 Q72 52 78 60 Q72 68 65 65 Q58 68 50 60Z" fill="#16a34a" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#leaves)" />
  </svg>
)

export default function Login() {
  const [loginType, setLoginType] = useState('password')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedRole, setSelectedRole] = useState('farmer')
  const [mounted, setMounted] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('') // Added otp state
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { setMounted(true) }, [])

  const handlePasswordLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { password }
      if (email.includes('@')) payload.email = email
      else payload.mobile = mobile || email
      
      const { data } = await api.post('/auth/login', payload)
      console.log('Login successful, user:', data.data.user)
      login(data.data.user, data.data.accessToken, data.data.refreshToken)
      toast.success(`Welcome back, ${data.data.user.name.split(' ')[0]}!`)
      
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
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendOTP = async () => {
    if (!mobile) return toast.error('Please enter mobile number')
    setLoading(true)
    try {
      await api.post('/auth/send-otp', { mobile })
      setOtpSent(true)
      toast.success('OTP sent successfully!')
    } catch {
      toast.error('Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async () => {
    if (otp.length < 6) return
    setLoading(true)
    try {
      const { data } = await api.post('/auth/verify-otp', { mobile, otp })
      if (data.data?.user && data.data?.accessToken) {
          console.log('OTP Verified, user:', data.data.user)
          login(data.data.user, data.data.accessToken, data.data.refreshToken)
          toast.success('Login successful!')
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
      console.error('OTP Verification error:', err)
      toast.error(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const selectedRoleData = ROLES.find(r => r.value === selectedRole)

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:ital,wght@0,400;0,700;1,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .login-root {
          min-height: 100vh;
          display: flex;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: #fafaf8;
          color: #1a1a18;
        }

        /* LEFT PANEL */
        .left-panel {
          width: 42%;
          min-height: 100vh;
          background: linear-gradient(160deg, #052e16 0%, #14532d 40%, #166534 100%);
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px 52px;
        }

        .left-panel .glow {
          position: absolute;
          width: 480px; height: 480px;
          background: radial-gradient(circle, rgba(74,222,128,0.18) 0%, transparent 70%);
          top: -100px; left: -100px;
          pointer-events: none;
        }
        .left-panel .glow2 {
          position: absolute;
          width: 360px; height: 360px;
          background: radial-gradient(circle, rgba(21,128,61,0.3) 0%, transparent 70%);
          bottom: -60px; right: -60px;
          pointer-events: none;
        }

        .brand-area { position: relative; z-index: 2; }
        .brand-logo {
          display: inline-flex; align-items: center; gap: 12px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 16px;
          padding: 10px 18px;
          backdrop-filter: blur(8px);
          margin-bottom: 56px;
        }
        .brand-logo-icon {
          width: 36px; height: 36px;
          background: #22c55e;
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 18px;
        }
        .brand-logo-text {
          font-size: 17px; font-weight: 800;
          color: #fff; letter-spacing: -0.3px;
        }
        .brand-logo-text span { color: #86efac; }

        .hero-text { position: relative; z-index: 2; }
        .hero-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(134,239,172,0.15);
          border: 1px solid rgba(134,239,172,0.25);
          border-radius: 100px; padding: 5px 14px;
          font-size: 11px; font-weight: 700;
          color: #86efac; letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 20px;
        }
        .eyebrow-dot { width: 6px; height: 6px; background: #4ade80; border-radius: 50%; }
        .hero-heading {
          font-family: 'Fraunces', serif;
          font-size: 44px; font-weight: 700; line-height: 1.1;
          color: #fff; letter-spacing: -1px;
          margin-bottom: 20px;
        }
        .hero-heading em { font-style: italic; color: #86efac; }
        .hero-desc {
          font-size: 15px; line-height: 1.7;
          color: rgba(255,255,255,0.55); max-width: 320px;
        }

        .stats-row {
          position: relative; z-index: 2;
          display: flex; gap: 0;
          border-top: 1px solid rgba(255,255,255,0.1);
          padding-top: 28px;
          margin-top: 48px;
        }
        .stat-item {
          flex: 1;
          padding-right: 24px;
          border-right: 1px solid rgba(255,255,255,0.1);
        }
        .stat-item:last-child { border-right: none; padding-left: 24px; padding-right: 0; }
        .stat-item:not(:first-child) { padding-left: 24px; }
        .stat-num {
          font-family: 'Fraunces', serif;
          font-size: 28px; font-weight: 700; color: #fff;
          line-height: 1;
        }
        .stat-label { font-size: 11px; color: rgba(255,255,255,0.4); margin-top: 4px; font-weight: 500; }

        .testimonial-card {
          position: relative; z-index: 2;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px; padding: 20px 22px;
          margin-top: 28px; backdrop-filter: blur(8px);
        }
        .testimonial-quote { font-size: 13.5px; line-height: 1.65; color: rgba(255,255,255,0.7); font-style: italic; }
        .testimonial-author { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
        .author-avatar {
          width: 32px; height: 32px; border-radius: 50%;
          background: linear-gradient(135deg, #4ade80, #16a34a);
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700; color: #052e16;
        }
        .author-info .name { font-size: 12px; font-weight: 700; color: #fff; }
        .author-info .location { font-size: 11px; color: rgba(255,255,255,0.4); }

        /* RIGHT PANEL */
        .right-panel {
          flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 24px 32px; background: #f8fafc; position: relative; overflow: hidden;
          gap: 16px; /* Space between the two containers */
        }
        .right-panel::before {
          content: ''; position: absolute;
          top: -200px; right: -200px; width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(22,163,74,0.04) 0%, transparent 70%);
          pointer-events: none;
        }

        .form-card {
          width: 100%; max-width: 440px;
          background: #fff; border: 1.5px solid #e5e7eb; border-radius: 24px;
          padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.06);
          opacity: 0; transform: translateY(16px);
          transition: opacity 0.4s ease, transform 0.4s ease;
          position: relative; z-index: 1;
        }
        .form-card.visible { opacity: 1; transform: translateY(0); }
        .form-card.bottom-card { padding: 20px 24px; }

        .form-header { margin-bottom: 32px; }
        .form-title {
          font-size: 28px; font-weight: 800; color: #1a1a18;
          letter-spacing: -0.5px; line-height: 1.2;
        }
        .form-subtitle { font-size: 13.5px; color: #6b7280; margin-top: 6px; }

        /* Tabs */
        .tab-switch {
          display: flex; background: #f3f4f6;
          border-radius: 14px; padding: 5px; gap: 4px;
          margin-bottom: 28px;
        }
        .tab-btn {
          flex: 1; padding: 9px 0; border: none; cursor: pointer;
          border-radius: 10px; font-size: 13px; font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all 0.2s ease; background: transparent; color: #9ca3af;
          display: flex; align-items: center; justify-content: center; gap: 7px;
        }
        .tab-btn.active {
          background: #fff; color: #1a1a18;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .tab-btn svg { opacity: 0.6; }
        .tab-btn.active svg { opacity: 1; }

        /* Input group */
        .field-group { margin-bottom: 18px; }
        .field-label {
          display: block; font-size: 11px; font-weight: 700;
          color: #9ca3af; letter-spacing: 0.1em; text-transform: uppercase;
          margin-bottom: 8px;
        }
        .input-wrapper { position: relative; }
        .input-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: #9ca3af; pointer-events: none; transition: color 0.2s;
          display: flex; align-items: center;
        }
        .field-input {
          width: 100%; padding: 13px 14px 13px 44px;
          border: 1.5px solid #e5e7eb; border-radius: 14px;
          font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif;
          background: #fff; color: #1a1a18;
          transition: all 0.2s ease; outline: none;
        }
        .field-input:focus { border-color: #16a34a; box-shadow: 0 0 0 4px rgba(22,163,74,0.08); }
        .field-input::placeholder { color: #d1d5db; }
        .pass-toggle {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #9ca3af;
          display: flex; align-items: center; padding: 2px;
          transition: color 0.2s;
        }
        .pass-toggle:hover { color: #16a34a; }

        .grid-2col { display: flex; gap: 12px; }

        /* Submit button */
        .submit-btn {
          width: 100%; padding: 14px;
          background: #16a34a; color: #fff;
          border: none; border-radius: 14px;
          font-size: 14px; font-weight: 800;
          font-family: 'Plus Jakarta Sans', sans-serif;
          cursor: pointer; letter-spacing: 0.04em;
          transition: all 0.2s ease;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          position: relative; overflow: hidden;
        }
        .submit-btn:hover { background: #15803d; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(22,163,74,0.3); }
        .submit-btn:active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }
        .btn-spinner {
          width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider */
        .divider { display: flex; align-items: center; gap: 14px; margin: 20px 0; }
        .divider-line { flex: 1; height: 1px; background: #e5e7eb; }
        .divider-text { font-size: 11px; font-weight: 700; color: #d1d5db; letter-spacing: 0.1em; }

        /* Google btn */
        .google-btn {
          width: 100%; padding: 13px;
          background: #fff; border: 1.5px solid #e5e7eb; border-radius: 14px;
          font-size: 13.5px; font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #374151; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          transition: all 0.2s ease;
        }
        .google-btn:hover { border-color: #d1d5db; background: #f9fafb; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }

        /* Role grid */
        .role-section { margin-top: 24px; }
        .role-section-title {
          font-size: 11px; font-weight: 700; color: #9ca3af;
          letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px;
        }
        .role-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .role-card {
          display: flex; flex-direction: column; align-items: center;
          gap: 6px; padding: 12px 6px;
          border: 1.5px solid #e5e7eb; border-radius: 14px;
          background: #fff; cursor: pointer;
          transition: all 0.2s ease; text-align: center;
        }
        .role-card:hover { border-color: #86efac; background: #f0fdf4; }
        .role-card.active { border-color: var(--rc, #16a34a); background: var(--rcbg, #f0fdf4); box-shadow: 0 0 0 3px rgba(22,163,74,0.1); }
        .role-card-emoji { font-size: 22px; line-height: 1; }
        .role-card-name { font-size: 10px; font-weight: 800; color: #374151; letter-spacing: 0.05em; text-transform: uppercase; }
        .role-card-hindi { font-size: 10px; color: #9ca3af; }

        /* Footer */
        .form-footer {
          text-align: center; margin-top: 24px;
          font-size: 13px; color: #6b7280;
        }
        .form-footer a { color: #16a34a; font-weight: 700; text-decoration: none; }
        .form-footer a:hover { text-decoration: underline; }

        /* OTP boxes */
        .otp-row { display: flex; gap: 10px; justify-content: center; }
        .otp-input {
          width: 52px; height: 58px;
          border: 1.5px solid #e5e7eb; border-radius: 14px;
          font-size: 22px; font-weight: 800; text-align: center;
          font-family: 'Plus Jakarta Sans', sans-serif; color: #1a1a18;
          background: #fff; outline: none; transition: all 0.2s;
        }
        .otp-input:focus { border-color: #16a34a; box-shadow: 0 0 0 4px rgba(22,163,74,0.08); }

        /* Responsive */
        @media (max-width: 900px) {
          .left-panel { display: none; }
          .right-panel { padding: 32px 24px; }
        }
      `}</style>

      <div className="login-root">
        {/* LEFT PANEL */}
        <div className="left-panel">
          <LeafPattern />
          <div className="glow" />
          <div className="glow2" />

          <div className="brand-area">
            <div className="brand-logo">
              <div className="brand-logo-icon">🌾</div>
              <span className="brand-logo-text">Agri<span>Tech</span></span>
            </div>

            <div className="hero-text">
              <div className="hero-eyebrow">
                <div className="eyebrow-dot" />
                India's Smart Farm Platform
              </div>
              <h1 className="hero-heading">
                Grow more.<br />
                Sell <em>smarter.</em><br />
                Live better.
              </h1>
              <p className="hero-desc">
                Connect with buyers, detect crop diseases with AI, consult agricultural experts — all in one platform built for India's farmers.
              </p>
            </div>

            <div>
              <div className="stats-row">
                {[
                  { num: '2.4L+', label: 'Active Farmers' },
                  { num: '₹840Cr', label: 'Trade Volume' },
                  { num: '18 States', label: 'Coverage' },
                ].map(s => (
                  <div className="stat-item" key={s.label}>
                    <div className="stat-num">{s.num}</div>
                    <div className="stat-label">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="testimonial-card">
                <p className="testimonial-quote">
                  "AgriTech helped me get 40% better price for my wheat harvest by connecting me directly to bulk buyers."
                </p>
                <div className="testimonial-author">
                  <div className="author-avatar">RS</div>
                  <div className="author-info">
                    <div className="name">Ramesh Singh</div>
                    <div className="location">Wheat Farmer · Madhya Pradesh</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">
          {/* Container 1: Local Login */}
          <div className={`form-card ${mounted ? 'visible' : ''}`}>
            <div className="form-header">
              <h2 className="form-title">Welcome back 👋</h2>
              <p className="form-subtitle">Sign in to your AgriTech account</p>
            </div>

            {/* Tab Toggle */}
            <div className="tab-switch">
              {[
                { id: 'password', label: 'Password', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg> },
                { id: 'otp', label: 'OTP Login', icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg> },
              ].map(t => (
                <button
                  key={t.id}
                  className={`tab-btn ${loginType === t.id ? 'active' : ''}`}
                  onClick={() => { setLoginType(t.id); setOtpSent(false) }}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* PASSWORD FORM */}
            {loginType === 'password' && (
              <form onSubmit={handlePasswordLogin}>
                <div className="field-group">
                  <div className="grid-2col">
                    <div style={{ flex: 1 }}>
                      <label className="field-label">Mobile Number</label>
                      <div className="input-wrapper">
                        <span className="input-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg></span>
                        <input className="field-input" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="98765 43210" maxLength={10} />
                      </div>
                    </div>
                    <div style={{ flex: 1.2 }}>
                      <label className="field-label">Email Address</label>
                      <div className="input-wrapper">
                        <span className="input-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg></span>
                        <input className="field-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@farm.com" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="field-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label className="field-label" style={{ marginBottom: 0 }}>Password</label>
                    <a href="#" style={{ fontSize: 11, color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>Forgot?</a>
                  </div>
                  <div className="input-wrapper">
                    <span className="input-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg></span>
                    <input className="field-input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ paddingRight: 40 }} />
                    <button type="button" className="pass-toggle" onClick={() => setShowPass(!showPass)}><EyeIcon open={showPass} /></button>
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading && <div className="btn-spinner" />}
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            {/* OTP FORM */}
            {loginType === 'otp' && (
              <div>
                {!otpSent ? (
                  <>
                    <div className="field-group">
                      <label className="field-label">Mobile Number</label>
                      <div className="input-wrapper">
                        <span className="input-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg></span>
                        <input className="field-input" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="10-digit mobile number" maxLength={10} />
                      </div>
                    </div>
                    <button className="submit-btn" onClick={handleSendOTP} disabled={loading || mobile.length < 10}>
                      {loading && <div className="btn-spinner" />}
                      {loading ? 'Sending...' : 'Send OTP →'}
                    </button>
                  </>
                ) : (
                  <>
                    <div style={{ textAlign: 'center', marginBottom: 20 }}><p style={{ fontSize: 13, color: '#6b7280' }}>OTP sent to <strong style={{ color: '#1a1a18' }}>+91 {mobile}</strong></p></div>
                    <div className="otp-row" style={{ marginBottom: 24 }}>
                      {[0, 1, 2, 3, 4, 5].map(i => (
                        <input key={i} type="text" maxLength={1} className="otp-input" value={otp[i] || ''} onChange={e => {
                          const val = e.target.value.replace(/\D/g, ''); const arr = otp.split(''); arr[i] = val; setOtp(arr.join('').slice(0, 6));
                          if (val && e.target.nextElementSibling) e.target.nextElementSibling.focus()
                        }} />
                      ))}
                    </div>
                    <button className="submit-btn" onClick={handleVerifyOTP} disabled={otp.length < 6 || loading}>
                      {loading && <div className="btn-spinner" />}
                      Verify & Login
                    </button>
                    <p style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: '#9ca3af' }}>Didn't receive? <button onClick={() => setOtpSent(false)} style={{ background: 'none', border: 'none', color: '#16a34a', fontWeight: 700, cursor: 'pointer', fontSize: 12, fontFamily: 'inherit' }}>Resend OTP</button></p>
                  </>
                )}
              </div>
            )}
            
            <p className="form-footer" style={{ marginTop: 20 }}>
              Don't have an account? <a href="/register">Create one free →</a>
            </p>
          </div>

          <div style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
             <div className="divider" style={{ margin: '8px 0' }}>
                <div className="divider-line" /><span className="divider-text">OR</span><div className="divider-line" />
             </div>
          </div>

          {/* Container 2: Social Login & Role Selection */}
          <div className={`form-card bottom-card ${mounted ? 'visible' : ''}`} style={{ transitionDelay: '0.1s' }}>
            <div className="role-section" style={{ marginTop: 0 }}>
              <p className="role-section-title">Sign in as</p>
              <div className="role-grid">
                {ROLES.map(role => (
                  <button
                    key={role.value} type="button"
                    className={`role-card ${selectedRole === role.value ? 'active' : ''}`}
                    style={{ '--rc': role.color, '--rcbg': role.bg }}
                    onClick={() => setSelectedRole(role.value)}
                  >
                    <span className="role-card-emoji">{role.emoji}</span>
                    <span className="role-card-name">{role.label}</span>
                    <span className="role-card-hindi">{role.hindi}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              className="google-btn"
              style={{ marginTop: 16 }}
              onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google?role=${selectedRole}` }}
            >
              <GoogleIcon />
              Continue with Google as {selectedRoleData?.label}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
