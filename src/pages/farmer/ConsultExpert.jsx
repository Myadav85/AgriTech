import { useState, useEffect } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiStar, FiCalendar, FiMessageSquare, FiVideo, FiSearch, FiMapPin, FiAward, FiClock, FiX, FiCheckCircle, FiXCircle } from 'react-icons/fi'

const SPECIALIZATIONS = [
  'All', 'Agronomy', 'Horticulture', 'Plant Pathology', 'Soil Science',
  'Entomology', 'Organic Farming', 'Seed Technology', 'Water Management',
  'Crop Protection', 'Agricultural Economics'
]

const STATUS_CONFIG = {
  pending: { icon: FiClock, color: 'text-amber-500', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' },
  accepted: { icon: FiCheckCircle, color: 'text-blue-500', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' },
  completed: { icon: FiCheckCircle, color: 'text-green-500', badge: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' },
  rejected: { icon: FiXCircle, color: 'text-red-500', badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' }
}

const ConsultExpert = () => {
  const routerLocation = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(routerLocation.state?.tab || 'find')
  const [experts, setExperts] = useState([])
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [booking, setBooking] = useState(null)
  const [form, setForm] = useState({ topic: '', description: '', scheduledAt: '', mode: 'chat' })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [filter, setFilter] = useState({ specialization: '', search: '' })

  useEffect(() => {
    if (activeTab === 'find') fetchExperts()
    if (activeTab === 'history') fetchConsultations()
  }, [activeTab])

  const fetchExperts = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter.specialization && filter.specialization !== 'All') params.specialization = filter.specialization
      const { data } = await api.get('/farmer/experts', { params })
      setExperts(data.data.experts)
    } catch { } finally { setLoading(false) }
  }

  const fetchConsultations = async () => {
    setLoadingHistory(true)
    try {
      const { data } = await api.get('/farmer/consultations')
      setConsultations(data.data.consultations)
    } catch { } finally { setLoadingHistory(false) }
  }

  useEffect(() => {
    const sessionId = searchParams.get('session_id')
    const paymentStatus = searchParams.get('payment')
    
    if (paymentStatus === 'cancelled') {
       toast.error('Payment was cancelled')
       searchParams.delete('payment')
       setSearchParams(searchParams, { replace: true })
    } else if (sessionId) {
       setBookingLoading(true)
       api.post('/farmer/consultations/book/verify', { session_id: sessionId })
         .then(() => {
            toast.success('Consultation successfully booked! ✅')
            setActiveTab('history')
         })
         .catch(err => toast.error(err.response?.data?.message || 'Payment verification failed'))
         .finally(() => {
            setBookingLoading(false)
            searchParams.delete('session_id')
            setSearchParams(searchParams, { replace: true })
         })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    if (activeTab === 'find') {
      const timer = setTimeout(fetchExperts, 300)
      return () => clearTimeout(timer)
    }
  }, [filter.specialization])

  const filteredExperts = experts.filter(e => {
    if (!filter.search) return true
    return e.name.toLowerCase().includes(filter.search.toLowerCase()) ||
           e.specialization?.toLowerCase().includes(filter.search.toLowerCase())
  })

  const handleBook = async () => {
    if (!form.topic) return toast.error('Topic is required')
    if (!form.scheduledAt) return toast.error('Please select date & time')
    const selectedDate = new Date(form.scheduledAt)
    if (selectedDate < new Date()) return toast.error('Cannot book in the past')

    setBookingLoading(true)
    try {
      const { data: initData } = await api.post('/farmer/consultations/book/init', { expert: booking._id, ...form });
      
      if (initData.data.isFree) {
        toast.success('Consultation successfully booked! ✅')
        setBooking(null)
        setForm({ topic: '', description: '', scheduledAt: '', mode: 'chat' })
        setActiveTab('history')
        setBookingLoading(false)
      } else {
        // Redirect to secure Stripe Checkout
        window.location.href = initData.data.url;
      }
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Failed to initialize booking');
      setBookingLoading(false); 
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">

          {/* Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 p-8 mb-6 text-white">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-10 w-24 h-24 bg-white/5 rounded-full translate-y-1/2" />
            <div className="relative">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Consult an Expert 👨‍⚕️</h1>
              <p className="text-blue-100 max-w-xl">Find verified agricultural doctors or check your past and upcoming consultation bookings.</p>
              
              {/* Tab Navigation Menu */}
              <div className="flex gap-2 mt-6 bg-white/10 p-1.5 rounded-xl inline-flex backdrop-blur-sm shadow-inner">
                <button onClick={() => setActiveTab('find')}
                  className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${
                    activeTab === 'find' ? 'bg-white text-indigo-600 shadow-md scale-105' : 'text-blue-100 hover:text-white hover:bg-white/10'
                  }`}>
                  🔍 Find Doctors
                </button>
                <button onClick={() => setActiveTab('history')}
                  className={`px-5 py-2 rounded-lg font-bold text-sm transition-all ${
                    activeTab === 'history' ? 'bg-white text-indigo-600 shadow-md scale-105' : 'text-blue-100 hover:text-white hover:bg-white/10'
                  }`}>
                  📅 My Consultations
                </button>
              </div>
            </div>
          </div>

          {activeTab === 'find' && (
            <div className="animate-fade-in">
              {/* Search & Filter Bar */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <FiSearch className="absolute left-3 top-3.5 text-gray-400" />
                    <input
                      value={filter.search}
                      onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
                      placeholder="Search by name or specialization..."
                      className="input-field pl-10"
                    />
                  </div>
                  <div className="relative">
                    <select
                      value={filter.specialization}
                      onChange={e => setFilter(p => ({ ...p, specialization: e.target.value }))}
                      className="input-field pr-10 min-w-[200px]"
                    >
                      <option value="">All Specializations</option>
                      {SPECIALIZATIONS.filter(s => s !== 'All').map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Expert Cards */}
              {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl h-64 animate-pulse border border-gray-100 dark:border-slate-700" />
                  ))}
                </div>
              ) : filteredExperts.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 text-center py-20">
                  <p className="text-5xl mb-4">👨‍⚕️</p>
                  <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">No experts found</p>
                  <p className="text-sm text-gray-400 mt-1">Try changing your filters or check back later</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredExperts.map(e => (
                    <div key={e._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden transition-all hover:shadow-lg hover:shadow-primary-500/10 hover:-translate-y-1 group">
                      <div className="relative h-20 bg-gradient-to-br from-teal-400 to-emerald-500">
                        <div className="absolute -bottom-8 left-5">
                          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-700 border-4 border-white dark:border-slate-800 flex items-center justify-center text-2xl font-bold text-teal-600 shadow-lg">
                            {e.profilePhoto ? <img src={e.profilePhoto} alt="" className="w-16 h-16 rounded-xl object-cover" /> : e.name[0]}
                          </div>
                        </div>
                        <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm px-3 py-1 rounded-full">
                          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{e.consultationFee ? `₹${e.consultationFee}` : 'FREE'}</span>
                          {e.consultationFee > 0 && <span className="text-xs text-gray-400">/session</span>}
                        </div>
                      </div>
                      <div className="pt-10 px-5 pb-5">
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg">Dr. {e.name}</h3>
                        <p className="text-sm text-primary-600 dark:text-primary-400 font-medium mt-0.5">{e.specialization || 'Agricultural Expert'}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => <FiStar key={i} className={`text-xs ${i < Math.round(e.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 dark:text-gray-600'}`} />)}
                          </div>
                          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{e.rating?.toFixed(1) || '0.0'}</span>
                          <span className="text-xs text-gray-400">({e.totalRatings || 0} reviews)</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500 dark:text-gray-400">
                          {e.experience > 0 && <span className="flex items-center gap-1 bg-gray-50 dark:bg-slate-700 px-2 py-1 rounded-lg"><FiAward className="text-primary-500" /> {e.experience} yrs</span>}
                          {e.location?.state && <span className="flex items-center gap-1 bg-gray-50 dark:bg-slate-700 px-2 py-1 rounded-lg"><FiMapPin className="text-red-400" /> {e.location.state}</span>}
                        </div>
                        <button onClick={() => setBooking(e)}
                          className="mt-4 w-full py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 transition-all shadow-sm flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-emerald-500/25">
                          <FiCalendar /> Book Consultation
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-in space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <FiCalendar className="text-indigo-500" /> Your Booked Appointments
              </h2>
              {loadingHistory ? (
                [...Array(3)].map((_, i) => <div key={i} className="h-32 bg-white dark:bg-slate-800 rounded-2xl animate-pulse" />)
              ) : consultations.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-10 text-center">
                  <span className="text-5xl mb-4 block">📅</span>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">No Bookings Yet!</h3>
                  <p className="text-gray-500 text-sm mb-4">You have not booked any doctors for consultation.</p>
                  <button onClick={() => setActiveTab('find')} className="px-6 py-2.5 bg-indigo-500 text-white font-bold rounded-xl hover:bg-indigo-600 transition-all">Book Now</button>
                </div>
              ) : (
                consultations.map(c => {
                  const config = STATUS_CONFIG[c.status] || STATUS_CONFIG.pending;
                  return (
                    <div key={c._id} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center font-bold text-white text-xl flex-shrink-0">
                            {c.expert?.profilePhoto ? <img src={c.expert.profilePhoto} alt="" className="w-14 h-14 rounded-2xl object-cover" /> : c.expert?.name?.[0]}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-gray-900 dark:text-white">Dr. {c.expert?.name}</h3>
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${config.badge}`}>{c.status}</span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">👨‍⚕️ {c.expert?.specialization}</p>
                            <div className="flex flex-wrap gap-2 text-xs font-semibold">
                              <span className="bg-gray-100 dark:bg-slate-700 px-2.5 py-1 rounded-md text-gray-600 dark:text-gray-300">📌 Topic: {c.topic}</span>
                              <span className="bg-indigo-50 dark:bg-indigo-900/30 px-2.5 py-1 rounded-md text-indigo-600 dark:text-indigo-400">🕒 {new Date(c.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                              <span className={`px-2.5 py-1 rounded-md ${c.mode === 'video' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' : 'bg-green-100 dark:bg-green-900/30 text-green-600'}`}>{c.mode === 'video' ? '📹 Video' : c.mode === 'both' ? '🔄 Both Mode' : '💬 Chat Only'}</span>
                            </div>
                          </div>
                        </div>
                        {(c.status === 'accepted' || c.status === 'confirmed') && (
                          <div className="mt-3 sm:mt-0">
                            <Link to={`/expert/chat/${c.roomId}`} className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-500 to-indigo-600 hover:scale-105 transition-all shadow-lg shadow-indigo-500/25">
                              {c.mode === 'video' || c.mode === 'both' ? <FiVideo className="text-lg" /> : <FiMessageSquare className="text-lg" />} 
                              Join Meeting
                            </Link>
                          </div>
                        )}
                      </div>
                      {c.status === 'rejected' && c.rejectionReason && (
                        <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 text-sm">
                          <p className="text-red-600 dark:text-red-400"><strong>Cancellation Reason:</strong> {c.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

        </div>
      </div>

      {/* Booking Modal (remains same) */}
      {booking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-teal-500 to-emerald-500 p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-lg font-bold">
                    {booking.profilePhoto ? <img src={booking.profilePhoto} alt="" className="w-12 h-12 rounded-xl object-cover" /> : booking.name[0]}
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Dr. {booking.name}</h2>
                    <p className="text-sm text-green-100">{booking.specialization} · {booking.experience || 0} yrs</p>
                  </div>
                </div>
                <button onClick={() => setBooking(null)} className="p-2 hover:bg-white/20 rounded-xl transition-all">
                  <FiX className="text-lg" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">What do you need help with? *</label>
                <input value={form.topic} onChange={e => setForm(p => ({ ...p, topic: e.target.value }))} placeholder="e.g., Wheat crop disease..." className="input-field" />
              </div>
              <div>
                <label className="label">Preferred Date & Time *</label>
                <div className="relative">
                  <FiClock className="absolute left-3 top-3.5 text-gray-400" />
                  <input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))} min={new Date().toISOString().slice(0, 16)} className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="label">Consultation Mode</label>
                <div className="grid grid-cols-3 gap-3">
                  {[{ v: 'chat', l: '💬 Chat' }, { v: 'video', l: '📹 Video' }, { v: 'both', l: '🔄 Both' }].map(({ v, l }) => (
                    <button key={v} onClick={() => setForm(p => ({ ...p, mode: v }))} className={`py-3 px-3 rounded-xl border-2 text-sm font-semibold transition-all ${form.mode === v ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400' : 'border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={() => setBooking(null)} className="flex-1 py-3 rounded-xl text-sm font-semibold bg-gray-100 dark:bg-slate-700">Cancel</button>
                <button onClick={handleBook} disabled={bookingLoading} className="flex-1 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-500">{bookingLoading ? 'Booking...' : 'Confirm ✅'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConsultExpert
