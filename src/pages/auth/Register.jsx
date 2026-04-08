import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'

const ROLES = [
  { value: 'farmer',  emoji: '🌾', label: 'Farmer',   hindi: 'किसान',     color: '#16a34a', bg: '#f0fdf4', border: '#86efac', desc: 'Sell crops & detect diseases' },
  { value: 'buyer',   emoji: '🛒', label: 'Buyer',    hindi: 'खरीदार',    color: '#0284c7', bg: '#f0f9ff', border: '#7dd3fc', desc: 'Buy directly from farmers' },
  { value: 'expert',  emoji: '👨‍🔬', label: 'Expert',   hindi: 'विशेषज्ञ', color: '#7c3aed', bg: '#faf5ff', border: '#c4b5fd', desc: 'Give agricultural advice' },
  { value: 'seller',  emoji: '🏪', label: 'Seller',   hindi: 'दुकानदार',   color: '#d97706', bg: '#fffbeb', border: '#fcd34d', desc: 'Manage seed store & products' },
]

const STATES = ['Andhra Pradesh','Bihar','Gujarat','Haryana','Karnataka','Madhya Pradesh','Maharashtra','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal']

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
]

const STEP_META = [
  { num: 1, title: 'Your Role',     icon: '🎯', desc: 'How will you use AgriTech?' },
  { num: 2, title: 'Your Details',  icon: '👤', desc: 'Personal information' },
  { num: 3, title: 'Your Location', icon: '📍', desc: 'Region & language preference' },
]

/* ── tiny SVG icons ── */
const EyeIcon = ({ open }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
    ) : (
      <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>
    )}
  </svg>
)

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
)

const LeafPattern = () => (
  <svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, opacity: 0.04 }}>
    <defs>
      <pattern id="lp" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M20 40 Q30 10 40 20 Q50 10 60 40 Q50 70 40 60 Q30 70 20 40Z" fill="#16a34a"/>
        <path d="M10 10 Q15 2 20 8 Q25 2 30 10 Q25 18 20 15 Q15 18 10 10Z" fill="#16a34a" transform="rotate(45 20 20) translate(-5 -5)"/>
        <path d="M50 60 Q58 52 65 58 Q72 52 78 60 Q72 68 65 65 Q58 68 50 60Z" fill="#16a34a"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#lp)"/>
  </svg>
)

export default function Register() {
  const [step, setStep]           = useState(1)
  const [animating, setAnimating] = useState(false)
  const [direction, setDirection] = useState(1)   // 1 = forward, -1 = back
  const [mounted, setMounted]     = useState(false)
  const [showPass, setShowPass]   = useState(false)
  const [loading, setLoading]     = useState(false)
  const [errors, setErrors]       = useState({})

  const [form, setForm] = useState({
    role: '', name: '', mobile: '', email: '', password: '',
    language: 'en', location: { state: '', district: '', village: '' }
  })

  const navigate = useNavigate()

  useEffect(() => { setMounted(true) }, [])

  const set  = (f, v) => { setForm(p => ({ ...p, [f]: v })); setErrors(e => ({ ...e, [f]: '' })) }
  const setL = (f, v) => setForm(p => ({ ...p, location: { ...p.location, [f]: v } }))

  const goStep = (next) => {
    if (next === step) return
    setDirection(next > step ? 1 : -1)
    setAnimating(true)
    setTimeout(() => { setStep(next); setAnimating(false) }, 220)
  }

  const validate2 = () => {
    const e = {}
    if (!form.name.trim())             e.name     = 'Name is required'
    if (!form.mobile && !form.email)   e.mobile   = 'Mobile or Email is required'
    if (form.mobile && form.mobile.length !== 10) e.mobile = 'Enter valid 10-digit mobile'
    if (!form.password || form.password.length < 6) e.password = 'Min 6 characters required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    setLoading(true)
    const payload = {
      name: form.name.trim(), role: form.role,
      password: form.password, language: form.language,
      location: form.location,
      ...(form.mobile.trim() && { mobile: form.mobile.trim() }),
      ...(form.email.trim()  && { email: form.email.trim().toLowerCase() }),
    }
    if (!payload.mobile && !payload.email) {
      toast.error('Mobile ya Email mein se ek zaroor dalo')
      setLoading(false); return
    }

    // Step 1: Register
    let data
    try {
      const res = await api.post('/auth/register', payload)
      data = res.data
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
      setLoading(false); return
    }

    // Step 2: Handle post-registration flow
    if (payload.mobile) {
      // Send OTP separately — registration already succeeded
      try {
        await api.post('/auth/send-otp', { mobile: payload.mobile })
        toast.success('Registration successful! OTP sent to your mobile.')
      } catch {
        toast.success('Registration successful! Please verify your mobile.')
      }
      navigate('/verify-otp', { state: { mobile: payload.mobile, action: 'register' } })
    } else {
      // Email flow — auto login
      if (data.data?.user && data.data?.accessToken) {
        toast.success('Registration successful! Welcome to AgriTech.')
        const dash = {
          farmer: '/farmer/dashboard',
          buyer: '/buyer/dashboard',
          expert: '/expert/dashboard',
          admin: '/admin/dashboard',
          seller: '/seller/dashboard'
        }
        navigate(dash[data.data.user.role] || '/')
      } else {
        toast.success('Registration successful! Please login.')
        navigate('/login')
      }
    }

    setLoading(false)
  }

  const selectedRole = ROLES.find(r => r.value === form.role)
  const progress = (step / 3) * 100

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:ital,wght@0,400;0,700;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .reg-root {
          min-height: 100vh; display: flex;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: #fafaf8; color: #1a1a18; overflow: hidden;
        }

        /* ── LEFT PANEL ── */
        .reg-left {
          width: 40%; min-height: 100vh;
          background: linear-gradient(160deg, #052e16 0%, #14532d 45%, #166534 100%);
          position: relative; overflow: hidden;
          display: flex; flex-direction: column; padding: 32px 40px;
        }
        .reg-left .glow1 {
          position: absolute; width: 450px; height: 450px;
          background: radial-gradient(circle, rgba(74,222,128,0.13) 0%, transparent 70%);
          top: -100px; left: -100px; pointer-events: none;
        }
        .reg-left .glow2 {
          position: absolute; width: 320px; height: 320px;
          background: radial-gradient(circle, rgba(21,128,61,0.22) 0%, transparent 70%);
          bottom: -60px; right: -60px; pointer-events: none;
        }

        .brand { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; margin-bottom: 40px; width: fit-content; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 8px 14px; backdrop-filter: blur(8px); }
        .brand-icon { width: 28px; height: 28px; background: #22c55e; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; }
        .brand-name { font-size: 15px; font-weight: 800; color: #fff; letter-spacing: -0.2px; }
        .brand-name span { color: #86efac; }

        /* Step progress sidebar */
        .sidebar-steps { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; }
        .sidebar-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(134,239,172,0.12); border: 1px solid rgba(134,239,172,0.2);
          border-radius: 100px; padding: 4px 12px;
          font-size: 10px; font-weight: 700; color: #86efac;
          letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 20px;
          width: fit-content;
        }
        .sidebar-tag-dot { width: 5px; height: 5px; background: #4ade80; border-radius: 50%; }

        .sidebar-heading {
          font-family: 'Fraunces', serif; font-size: 34px; font-weight: 700;
          line-height: 1.1; color: #fff; letter-spacing: -0.6px; margin-bottom: 36px;
        }
        .sidebar-heading em { font-style: italic; color: #86efac; }

        .step-list { display: flex; flex-direction: column; gap: 0; }
        .step-item {
          display: flex; align-items: flex-start; gap: 14px;
          padding: 14px 0; position: relative;
          transition: opacity 0.3s;
        }
        .step-item:not(:last-child)::after {
          content: ''; position: absolute; left: 17px; top: 46px;
          width: 2px; height: calc(100% - 20px);
          background: rgba(255,255,255,0.1);
        }
        .step-item.done::after { background: rgba(74,222,128,0.4); }

        .step-dot-wrap {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.04);
          font-size: 13px; font-weight: 800; color: rgba(255,255,255,0.35);
          transition: all 0.3s; position: relative; z-index: 1;
        }
        .step-item.done .step-dot-wrap {
          background: #22c55e; border-color: #22c55e; color: #052e16;
          box-shadow: 0 0 0 4px rgba(34,197,94,0.15);
        }
        .step-item.active .step-dot-wrap {
          background: rgba(134,239,172,0.15); border-color: #86efac; color: #86efac;
          box-shadow: 0 0 0 4px rgba(134,239,172,0.1);
        }
        .step-content { padding-top: 4px; }
        .step-label {
          font-size: 13px; font-weight: 800; color: rgba(255,255,255,0.35);
          transition: color 0.3s; display: flex; align-items: center; gap: 6px;
        }
        .step-item.active .step-label { color: #fff; }
        .step-item.done .step-label { color: rgba(255,255,255,0.55); }
        .step-sublabel { font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 2px; }
        .step-item.active .step-sublabel { color: rgba(255,255,255,0.4); }

        .sidebar-bottom { position: relative; z-index: 2; }
        .sidebar-info {
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px; padding: 14px 16px;
        }
        .info-row { display: flex; align-items: center; gap: 8px; padding: 5px 0; }
        .info-row:not(:last-child) { border-bottom: 1px solid rgba(255,255,255,0.06); }
        .info-icon { font-size: 14px; width: 22px; text-align: center; flex-shrink: 0; }
        .info-text { font-size: 11px; color: rgba(255,255,255,0.45); line-height: 1.4; }

        /* ── RIGHT PANEL ── */
        .reg-right {
          flex: 1; display: flex; align-items: center; justify-content: center;
          padding: 32px 48px; background: #fafaf8; position: relative; overflow: hidden;
        }
        .reg-right::before {
          content: ''; position: absolute;
          top: -200px; right: -200px; width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(22,163,74,0.04) 0%, transparent 70%);
          pointer-events: none;
        }

        .form-wrap {
          width: 100%; max-width: 420px;
          opacity: 0; transform: translateY(16px);
          transition: opacity 0.4s ease, transform 0.4s ease;
        }
        .form-wrap.visible { opacity: 1; transform: translateY(0); }

        /* Progress bar */
        .progress-shell {
          height: 3px; background: #e9ecef; border-radius: 99px; margin-bottom: 28px; overflow: hidden;
        }
        .progress-fill {
          height: 100%; background: linear-gradient(90deg, #16a34a, #4ade80);
          border-radius: 99px;
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .form-header { margin-bottom: 22px; }
        .form-step-badge {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10px; font-weight: 700; color: #16a34a;
          background: #f0fdf4; border: 1px solid #bbf7d0;
          border-radius: 100px; padding: 3px 10px;
          margin-bottom: 10px; letter-spacing: 0.05em; text-transform: uppercase;
        }
        .form-title { font-size: 22px; font-weight: 800; color: #1a1a18; letter-spacing: -0.4px; line-height: 1.2; }
        .form-subtitle { font-size: 12.5px; color: #6b7280; margin-top: 3px; }

        /* Step panels */
        .step-panel {
          transition: opacity 0.22s ease, transform 0.22s ease;
        }
        .step-panel.exit { opacity: 0; transform: translateX(-20px); }
        .step-panel.exit-back { opacity: 0; transform: translateX(20px); }

        /* Role cards */
        .role-grid-reg { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 6px; }
        .role-card-reg {
          border: 1.5px solid #e9ecef; border-radius: 14px;
          padding: 14px 12px; cursor: pointer;
          background: #fff; transition: all 0.2s;
          text-align: left; position: relative; overflow: hidden;
        }
        .role-card-reg::before {
          content: ''; position: absolute; inset: 0;
          background: var(--rbg, #f0fdf4); opacity: 0;
          transition: opacity 0.2s;
        }
        .role-card-reg:hover::before { opacity: 0.5; }
        .role-card-reg.sel::before { opacity: 1; }
        .role-card-reg.sel { border-color: var(--rc, #16a34a); box-shadow: 0 0 0 3px color-mix(in srgb, var(--rc, #16a34a) 10%, transparent); }
        .role-card-inner { position: relative; z-index: 1; }
        .role-emoji-big { font-size: 26px; line-height: 1; margin-bottom: 7px; display: block; }
        .role-name-row { display: flex; align-items: baseline; gap: 5px; margin-bottom: 2px; }
        .role-name-en { font-size: 13px; font-weight: 800; color: #1a1a18; }
        .role-name-hi { font-size: 10px; color: #9ca3af; font-weight: 500; }
        .role-desc-reg { font-size: 10.5px; color: #6b7280; line-height: 1.4; }
        .sel-check {
          position: absolute; top: 10px; right: 10px; z-index: 2;
          width: 18px; height: 18px; border-radius: 50%;
          background: var(--rc, #16a34a); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 9px; font-weight: 900;
          opacity: 0; transform: scale(0.5);
          transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .role-card-reg.sel .sel-check { opacity: 1; transform: scale(1); }

        /* Fields */
        .field { margin-bottom: 13px; }
        .field-label {
          display: block; font-size: 10px; font-weight: 700;
          color: #9ca3af; letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 6px;
        }
        .field-label span { color: #f87171; margin-left: 1px; }
        .input-wrap { position: relative; }
        .input-icon {
          position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
          color: #9ca3af; pointer-events: none; display: flex; align-items: center;
          transition: color 0.2s;
        }
        .fi {
          width: 100%; padding: 11px 12px 11px 40px;
          border: 1.5px solid #e9ecef; border-radius: 12px;
          font-size: 13px; font-family: inherit; background: #fff; color: #1a1a18;
          outline: none; transition: all 0.2s;
        }
        .fi:focus { border-color: #16a34a; box-shadow: 0 0 0 3px rgba(22,163,74,0.06); }
        .fi::placeholder { color: #ced4da; }
        .fi.err { border-color: #f87171; }
        .fi.err:focus { border-color: #f87171; box-shadow: 0 0 0 3px rgba(248,113,113,0.1); }
        .fi-select { padding-left: 12px; appearance: none; cursor: pointer; }
        .eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #9ca3af; display: flex; align-items: center; padding: 2px; }
        .err-msg { font-size: 10.5px; color: #ef4444; margin-top: 4px; display: flex; align-items: center; gap: 4px; }

        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

        /* Language pills */
        .lang-grid { display: flex; flex-wrap: wrap; gap: 6px; }
        .lang-pill {
          padding: 5px 11px; border-radius: 100px;
          border: 1.5px solid #e9ecef; background: #fff;
          font-size: 11px; font-weight: 600; color: #6b7280;
          cursor: pointer; transition: all 0.15s;
        }
        .lang-pill:hover { border-color: #86efac; color: #16a34a; background: #f0fdf4; }
        .lang-pill.sel-lang { background: #16a34a; border-color: #16a34a; color: #fff; }

        /* Hint box */
        .hint-box {
          background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px;
          padding: 10px 12px; margin-bottom: 14px;
          display: flex; align-items: flex-start; gap: 8px;
        }
        .hint-icon { font-size: 14px; flex-shrink: 0; margin-top: 1px; }
        .hint-text { font-size: 11px; color: #166534; line-height: 1.5; }

        /* Nav buttons */
        .btn-row { display: flex; gap: 8px; margin-top: 18px; }
        .btn-back {
          padding: 11px 18px; border-radius: 12px;
          border: 1.5px solid #e9ecef; background: #fff;
          font-size: 13px; font-weight: 700; font-family: inherit;
          color: #495057; cursor: pointer;
          display: flex; align-items: center; gap: 6px;
          transition: all 0.2s;
        }
        .btn-back:hover { background: #f8f9fa; border-color: #dee2e6; }

        .btn-next {
          flex: 1; padding: 12px;
          background: #16a34a; color: #fff;
          border: none; border-radius: 12px;
          font-size: 13px; font-weight: 800; font-family: inherit;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;
          transition: all 0.2s; letter-spacing: 0.02em;
        }
        .btn-next:hover:not(:disabled) { background: #15803d; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(22,163,74,0.25); }
        .btn-next:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; box-shadow: none !important; }

        .btn-spinner {
          width: 13px; height: 13px; border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff; border-radius: 50%;
          animation: rspin 0.6s linear infinite;
        }
        @keyframes rspin { to { transform: rotate(360deg); } }

        /* Divider */
        .divider { display: flex; align-items: center; gap: 12px; margin: 16px 0; }
        .div-line { flex: 1; height: 1px; background: #e9ecef; }
        .div-txt { font-size: 10px; font-weight: 700; color: #dee2e6; letter-spacing: 0.08em; }

        /* Google */
        .google-btn {
          width: 100%; padding: 11px; background: #fff;
          border: 1.5px solid #e9ecef; border-radius: 12px;
          font-size: 13px; font-weight: 700; font-family: inherit;
          color: #495057; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.2s;
        }
        .google-btn:hover { background: #f8f9fa; border-color: #dee2e6; }

        /* Footer */
        .reg-footer { text-align: center; margin-top: 18px; font-size: 12px; color: #6c757d; }
        .reg-footer a { color: #16a34a; font-weight: 700; text-decoration: none; }

        /* Responsive */
        @media (max-width: 900px) {
          .reg-left { display: none; }
          .reg-right { padding: 24px; }
          .reg-root { overflow: auto; }
        }
        @media (max-height: 700px) {
          .reg-left .brand { margin-bottom: 20px; }
          .sidebar-heading { font-size: 26px; margin-bottom: 24px; }
          .role-grid-reg { gap: 7px; }
        }
      `}</style>

      <div className="reg-root">
        {/* ── LEFT ── */}
        <div className="reg-left">
          <LeafPattern />
          <div className="glow1" /><div className="glow2" />

          <div className="brand" style={{ position: 'relative', zIndex: 2 }}>
            <div className="brand-icon">🌾</div>
            <span className="brand-name">Agri<span>Tech</span></span>
          </div>

          <div className="sidebar-steps">
            <div className="sidebar-tag">
              <div className="sidebar-tag-dot" />
              Create Account
            </div>
            <h2 className="sidebar-heading">
              Start your<br />
              <em>farming</em><br />
              journey.
            </h2>

            <div className="step-list">
              {STEP_META.map(s => {
                const isDone   = step > s.num
                const isActive = step === s.num
                return (
                  <div key={s.num} className={`step-item ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}>
                    <div className="step-dot-wrap">
                      {isDone ? '✓' : s.icon}
                    </div>
                    <div className="step-content">
                      <div className="step-label">
                        <span>Step {s.num}</span>
                        <span style={{ opacity: 0.4 }}>·</span>
                        <span>{s.title}</span>
                      </div>
                      <div className="step-sublabel">{s.desc}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="sidebar-bottom" style={{ position: 'relative', zIndex: 2 }}>
            <div className="sidebar-info">
              {[
                { icon: '🔒', text: 'Your data is encrypted and secure' },
                { icon: '🆓', text: 'Free forever — no hidden charges' },
                { icon: '🌐', text: '9 regional languages supported' },
              ].map(i => (
                <div className="info-row" key={i.text}>
                  <span className="info-icon">{i.icon}</span>
                  <span className="info-text">{i.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div className="reg-right">
          <div className={`form-wrap ${mounted ? 'visible' : ''}`}>

            {/* Progress bar */}
            <div className="progress-shell">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <div className="form-header">
              <div className="form-step-badge">
                {STEP_META[step-1].icon} Step {step} of 3
              </div>
              <h2 className="form-title">{
                step === 1 ? 'Choose your role' :
                step === 2 ? 'Tell us about you' :
                'Where are you based?'
              }</h2>
              <p className="form-subtitle">{STEP_META[step-1].desc}</p>
            </div>

            {/* ── STEP 1: ROLE ── */}
            {step === 1 && (
              <div className="step-panel">
                <div className="role-grid-reg">
                  {ROLES.map(role => (
                    <button
                      key={role.value} type="button"
                      className={`role-card-reg ${form.role === role.value ? 'sel' : ''}`}
                      style={{ '--rc': role.color, '--rbg': role.bg }}
                      onClick={() => set('role', role.value)}
                    >
                      <div className="role-card-inner">
                        <span className="role-emoji-big">{role.emoji}</span>
                        <div className="role-name-row">
                          <span className="role-name-en">{role.label}</span>
                          <span className="role-name-hi">{role.hindi}</span>
                        </div>
                        <p className="role-desc-reg">{role.desc}</p>
                      </div>
                      <div className="sel-check">✓</div>
                    </button>
                  ))}
                </div>

                {form.role && (
                  <div className="hint-box" style={{ marginTop: 10 }}>
                    <span className="hint-icon">💡</span>
                    <span className="hint-text">
                      Selected: <strong>{selectedRole?.label}</strong> — {selectedRole?.desc}. You can change this later from settings.
                    </span>
                  </div>
                )}

                <div className="btn-row" style={{ marginTop: 14 }}>
                  <button
                    className="btn-next"
                    disabled={!form.role}
                    onClick={() => goStep(2)}
                  >
                    Continue
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                </div>

                <div className="divider"><div className="div-line" /><span className="div-txt">OR</span><div className="div-line" /></div>

                <button className="google-btn" onClick={() => {
                  if (!form.role) return toast.error('Please select a role first')
                  window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google?role=${form.role}`
                }}>
                  <GoogleIcon />
                  {form.role ? `Sign up as ${selectedRole?.label} with Google` : 'Continue with Google'}
                </button>
              </div>
            )}

            {/* ── STEP 2: PERSONAL INFO ── */}
            {step === 2 && (
              <div className="step-panel">
                <div className="field">
                  <label className="field-label">Full Name <span>*</span></label>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </span>
                    <input
                      className={`fi ${errors.name ? 'err' : ''}`}
                      value={form.name} onChange={e => set('name', e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.name && <div className="err-msg">⚠ {errors.name}</div>}
                </div>

                <div className="grid2">
                  <div className="field">
                    <label className="field-label">Mobile <span style={{ color: '#9ca3af', fontWeight: 500, textTransform: 'none', letterSpacing: 0, fontSize: 9 }}>(or Email)</span></label>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
                      </span>
                      <input
                        className={`fi ${errors.mobile ? 'err' : ''}`}
                        value={form.mobile} onChange={e => set('mobile', e.target.value)}
                        placeholder="10-digit number" maxLength={10}
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">Email</label>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                      </span>
                      <input
                        className="fi" type="email"
                        value={form.email} onChange={e => set('email', e.target.value)}
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>
                </div>
                {errors.mobile && <div className="err-msg" style={{ marginTop: -8, marginBottom: 8 }}>⚠ {errors.mobile}</div>}

                <div className="field">
                  <label className="field-label">Password <span>*</span></label>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    </span>
                    <input
                      className={`fi ${errors.password ? 'err' : ''}`}
                      type={showPass ? 'text' : 'password'}
                      value={form.password} onChange={e => set('password', e.target.value)}
                      placeholder="Minimum 6 characters"
                      style={{ paddingRight: 40 }}
                    />
                    <button type="button" className="eye-btn" onClick={() => setShowPass(p => !p)}>
                      <EyeIcon open={showPass} />
                    </button>
                  </div>
                  {errors.password && <div className="err-msg">⚠ {errors.password}</div>}

                  {/* Password strength */}
                  {form.password.length > 0 && (
                    <div style={{ marginTop: 7, display: 'flex', gap: 4, alignItems: 'center' }}>
                      {[1,2,3,4].map(n => {
                        const strength = form.password.length >= 12 ? 4 : form.password.length >= 8 ? 3 : form.password.length >= 6 ? 2 : 1
                        return (
                          <div key={n} style={{
                            height: 3, flex: 1, borderRadius: 99,
                            background: n <= strength ? (strength <= 1 ? '#ef4444' : strength <= 2 ? '#f97316' : strength <= 3 ? '#eab308' : '#16a34a') : '#e9ecef',
                            transition: 'background 0.3s'
                          }} />
                        )
                      })}
                      <span style={{ fontSize: 9, color: '#9ca3af', fontWeight: 700, marginLeft: 4, whiteSpace: 'nowrap' }}>
                        {form.password.length >= 12 ? 'Strong' : form.password.length >= 8 ? 'Good' : form.password.length >= 6 ? 'Weak' : 'Too short'}
                      </span>
                    </div>
                  )}
                </div>

                <div className="btn-row">
                  <button className="btn-back" onClick={() => goStep(1)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                    Back
                  </button>
                  <button
                    className="btn-next"
                    onClick={() => { if (validate2()) goStep(3) }}
                  >
                    Continue
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3: LOCATION & LANGUAGE ── */}
            {step === 3 && (
              <div className="step-panel">
                <div className="grid2">
                  <div className="field">
                    <label className="field-label">State</label>
                    <div className="input-wrap">
                      <select
                        className="fi fi-select"
                        value={form.location.state}
                        onChange={e => setL('state', e.target.value)}
                      >
                        <option value="">Select state</option>
                        {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label className="field-label">District</label>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                      </span>
                      <input
                        className="fi"
                        value={form.location.district}
                        onChange={e => setL('district', e.target.value)}
                        placeholder="Your district"
                      />
                    </div>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Village <span style={{ color: '#9ca3af', fontWeight: 500, textTransform: 'none', letterSpacing: 0, fontSize: 9 }}>(optional)</span></label>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                    </span>
                    <input
                      className="fi"
                      value={form.location.village}
                      onChange={e => setL('village', e.target.value)}
                      placeholder="Village / town name"
                    />
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">Preferred Language</label>
                  <div className="lang-grid">
                    {LANGUAGES.map(l => (
                      <button
                        key={l.code} type="button"
                        className={`lang-pill ${form.language === l.code ? 'sel-lang' : ''}`}
                        onClick={() => set('language', l.code)}
                      >
                        {l.native}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary card */}
                <div style={{
                  background: '#f8fafc', border: '1.5px solid #e9ecef', borderRadius: 12,
                  padding: '12px 14px', marginBottom: 4, marginTop: 6
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Account Summary</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px' }}>
                    {[
                      { label: 'Role', value: `${selectedRole?.emoji} ${selectedRole?.label}` },
                      { label: 'Name', value: form.name || '—' },
                      { label: 'Contact', value: form.mobile || form.email || '—' },
                    ].map(item => (
                      <div key={item.label}>
                        <div style={{ fontSize: 9, color: '#adb5bd', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#374151' }}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="btn-row">
                  <button className="btn-back" onClick={() => goStep(2)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                    Back
                  </button>
                  <button className="btn-next" onClick={handleSubmit} disabled={loading}>
                    {loading ? <><div className="btn-spinner" /> Creating...</> : <>Create Account 🎉</>}
                  </button>
                </div>
              </div>
            )}

            <p className="reg-footer">
              Already have an account?{' '}
              <Link to="/login">Sign in →</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}