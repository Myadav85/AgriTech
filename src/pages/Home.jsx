import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import MSPTicker from '../components/MSPTicker'
import { FiArrowRight, FiStar, FiShield, FiZap, FiUsers } from 'react-icons/fi'
import { GiPlantWatering, GiMedicines, GiWheat, GiFarmer } from 'react-icons/gi'
import { MdRecordVoiceOver } from 'react-icons/md'

const QUICK_ACTIONS = [
  { icon: GiWheat, label: 'Sell Crop', desc: 'List your harvest at best MSP prices', href: '/farmer/sell-crop', color: 'from-green-500 to-primary-600', roles: ['farmer'] },
  { icon: GiPlantWatering, label: 'Disease Detection', desc: 'AI-powered plant disease detection', href: '/farmer/disease-detection', color: 'from-emerald-500 to-teal-600', roles: ['farmer'] },
  { icon: MdRecordVoiceOver, label: 'Consult Expert', desc: 'Chat/video with agricultural experts', href: '/farmer/consult-expert', color: 'from-blue-500 to-indigo-600', roles: ['farmer', 'buyer'] },
  { icon: GiMedicines, label: 'Buy Fertilizers', desc: 'Get inputs at government prices', href: '/fertilizer', color: 'from-orange-500 to-earth-600', roles: ['farmer', 'buyer'] },
  { icon: GiWheat, label: 'Browse Crops', desc: 'Buy fresh crops from verified farmers', href: '/buyer/browse', color: 'from-green-400 to-primary-500', roles: ['buyer'] },
]

const FEATURES = [
  { icon: FiShield, title: 'Verified Farmers', desc: 'All farmers verified with Aadhaar and location', color: 'text-green-600' },
  { icon: FiZap, title: 'AI Disease Detection', desc: 'Detect 50+ crop diseases with 95% accuracy', color: 'text-blue-600' },
  { icon: FiUsers, title: '500+ Experts', desc: 'Connect with agronomists across 28 states', color: 'text-purple-600' },
  { icon: FiStar, title: 'Best Prices', desc: 'Live MSP rates updated daily from govt portals', color: 'text-yellow-600' }
]

const SCHEMES = [
  { title: 'PM-KISAN Samman Nidhi', desc: '₹6,000/year for small and marginal farmers', tag: 'Central Scheme' },
  { title: 'Pradhan Mantri Fasal Bima Yojana', desc: 'Crop insurance at minimal premium', tag: 'Insurance' },
  { title: 'Kisan Credit Card (KCC)', desc: 'Flexible credit for agricultural needs', tag: 'Finance' },
  { title: 'Soil Health Card Scheme', desc: 'Free soil testing and nutrient recommendations', tag: 'Health' }
]

const TESTIMONIALS = [
  { name: 'Ramesh Patel', role: 'Wheat Farmer, Gujarat', text: 'AgriTech ne meri fasal ka sahi daam dilaya. Ab seedha buyer se deal karta hoon!', rating: 5 },
  { name: 'Sunita Devi', role: 'Rice Farmer, Bihar', text: 'Disease detection feature bahut helpful hai. Doctor se pehle app ne bataya!', rating: 5 },
  { name: 'Arjun Singh', role: 'Cotton Farmer, Rajasthan', text: 'Expert consultation ne meri poori crop save ki. Bahut shukriya AgriTech!', rating: 5 }
]

const Home = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const actions = QUICK_ACTIONS.filter(a => !user || a.roles.includes(user.role))

  useEffect(() => {
    const isAuthSuccess = new URLSearchParams(window.location.search).get('login') === 'success'
    if (user && isAuthSuccess) {
      console.log('Auth success detected, navigating to:', `/${user.role}/dashboard`)
      navigate(`/${user.role}/dashboard`)
    }
  }, [user, navigate])

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />
      <MSPTicker />

      {/* Hero */}
      <section className="relative pt-16 pb-20 overflow-hidden">
        <div className="absolute inset-0 gradient-green opacity-5 dark:opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 text-center">
          <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-4 py-2 rounded-full text-sm font-semibold mb-6 animate-fade-in">
            <span>🌟</span> India's #1 AgriTech Platform
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-gray-900 dark:text-white mb-6 animate-slide-up leading-tight">
            किसान की ताकत<br />
            <span className="text-primary-600 dark:text-primary-400">Technology से</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Sell crops directly to buyers, detect plant diseases with AI, consult agricultural experts, and access government schemes — all in one platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user
              ? <Link to={`/${user.role}/dashboard`} className="btn-primary text-lg px-8 py-4">Go to Dashboard <FiArrowRight /></Link>
              : <>
                <Link to="/register" className="btn-primary text-lg px-8 py-4">Start for Free <FiArrowRight /></Link>
                <Link to="/login" className="btn-outline text-lg px-8 py-4">Sign In</Link>
              </>}
          </div>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto">
            {[['10,000+', 'Farmers'], ['500+', 'Experts'], ['₹50Cr+', 'Sales'], ['50+', 'Districts']].map(([num, label]) => (
              <div key={label} className="text-center">
                <p className="text-3xl font-heading font-bold text-primary-600 dark:text-primary-400">{num}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      {user && (
        <section className="py-12 bg-gray-50 dark:bg-slate-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="section-title text-center mb-8">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {actions.map(({ icon: Icon, label, desc, href, color }) => (
                <Link key={href} to={href} className="group card-hover text-center hover:shadow-glow-green">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="text-2xl text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-800 dark:text-white mb-1">{label}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-gray-900 dark:text-white mb-4">Why AgriTech?</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Built specifically for Indian farmers, in Indian languages, for Indian conditions</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card text-center">
              <div className={`w-12 h-12 rounded-xl bg-gray-50 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4`}>
                <Icon className={`text-2xl ${color}`} />
              </div>
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Govt Schemes */}
      <section className="py-16 bg-gradient-to-br from-primary-50 to-earth-50 dark:from-slate-800 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-heading font-bold text-gray-900 dark:text-white mb-3">🏛️ Government Schemes</h2>
            <p className="text-gray-500 dark:text-gray-400">Know your rights and benefits</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SCHEMES.map(({ title, desc, tag }) => (
              <div key={title} className="card flex gap-4">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">🏛️</div>
                <div>
                  <div className="flex items-start gap-2 mb-1">
                    <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{title}</h3>
                    <span className="badge-green text-xs flex-shrink-0">{tag}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-heading font-bold text-center text-gray-900 dark:text-white mb-10">Farmers' Success Stories</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map(({ name, role, text, rating }) => (
            <div key={name} className="card">
              <div className="flex gap-1 mb-3">{[...Array(rating)].map((_, i) => <FiStar key={i} className="text-yellow-400 fill-yellow-400" />)}</div>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">"{text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-bold text-primary-700 dark:text-primary-400">{name[0]}</div>
                <div><p className="font-semibold text-gray-800 dark:text-white text-sm">{name}</p><p className="text-xs text-gray-400">{role}</p></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="py-16 gradient-green text-white text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">Ready to Transform Your Farm?</h2>
          <p className="text-green-100 mb-8 text-lg">Join 10,000+ farmers already using AgriTech</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-green-50 transition-all text-lg shadow-lg">
            Get Started Free <FiArrowRight />
          </Link>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-white font-bold text-lg"><GiWheat className="text-primary-400 text-2xl" /> AgriTech</div>
            <p className="text-sm">© 2025 AgriTech. Empowering Indian farmers with technology.</p>
            <div className="flex gap-6 text-sm">
              {['Privacy', 'Terms', 'Support', 'Contact'].map(link => (
                <a key={link} href="#" className="hover:text-white transition-colors">{link}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Home
