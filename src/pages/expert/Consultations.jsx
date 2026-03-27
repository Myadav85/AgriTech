import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiMessageSquare, FiClock, FiCheckCircle, FiXCircle, FiCalendar, FiVideo, FiUser, FiMapPin } from 'react-icons/fi'

const STATUS_CONFIG = {
  pending: { icon: FiClock, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' },
  accepted: { icon: FiCheckCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' },
  completed: { icon: FiCheckCircle, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800', badge: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' },
  rejected: { icon: FiXCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' }
}

const Consultations = () => {
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tab, setTab] = useState('pending')
  const [counts, setCounts] = useState({ pending: 0, accepted: 0, completed: 0, rejected: 0 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/expert/consultations', { params: { status: tab } })
      setConsultations(data.data.consultations)
    } catch { } finally { setLoading(false) }
  }

  // Fetch counts for all tabs
  const fetchCounts = async () => {
    try {
      const { data } = await api.get('/expert/dashboard')
      setCounts({
        pending: data.data.pending || 0,
        accepted: data.data.accepted || 0,
        completed: data.data.completed || 0,
        rejected: 0
      })
    } catch {}
  }

  useEffect(() => { fetchData(); fetchCounts() }, [tab])

  const handleAction = async (id, action, reason = '') => {
    try {
      await api.put(`/expert/consultations/${id}`, { action, rejectionReason: reason })
      toast.success(`Consultation ${action}ed successfully! ✅`)
      fetchData()
      fetchCounts()
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed') }
  }

  const TABS = [
    { key: 'pending', label: 'Pending', icon: FiClock, count: counts.pending },
    { key: 'accepted', label: 'Active', icon: FiCheckCircle, count: counts.accepted },
    { key: 'completed', label: 'Completed', icon: FiCheck, count: counts.completed },
    { key: 'rejected', label: 'Rejected', icon: FiXCircle, count: counts.rejected }
  ]

  const config = STATUS_CONFIG[tab]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Consultations 📋</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your consultation requests from farmers</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {TABS.map(({ key, label, icon: Icon, count }) => (
              <button key={key} onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  tab === key 
                    ? 'bg-gradient-to-r from-primary-500 to-emerald-500 text-white shadow-lg shadow-primary-500/25' 
                    : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700'
                }`}>
                <Icon className="text-sm" />
                {label}
                {count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${
                    tab === key ? 'bg-white/20' : 'bg-gray-100 dark:bg-slate-700'
                  }`}>{count}</span>
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="card h-32 animate-pulse bg-gray-100 dark:bg-slate-700 rounded-2xl" />
              ))}
            </div>
          ) : consultations.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 text-center py-20">
              <p className="text-5xl mb-4">{tab === 'pending' ? '⏳' : tab === 'accepted' ? '💬' : tab === 'completed' ? '✅' : '❌'}</p>
              <p className="text-lg font-semibold text-gray-600 dark:text-gray-300 capitalize">No {tab} consultations</p>
              <p className="text-sm text-gray-400 mt-1">
                {tab === 'pending' ? 'New requests from farmers will appear here' : 
                 tab === 'accepted' ? 'Accept pending requests to start sessions' : 
                 tab === 'completed' ? 'Completed consultations will be listed here' :
                 'Rejected consultations will appear here'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {consultations.map(c => (
                <div key={c._id} className={`bg-white dark:bg-slate-800 rounded-2xl border ${config.border} overflow-hidden transition-all hover:shadow-md`}>
                  <div className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      {/* Farmer Info */}
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-emerald-500 flex items-center justify-center font-bold text-white text-xl flex-shrink-0">
                          {c.farmer?.profilePhoto 
                            ? <img src={c.farmer.profilePhoto} alt="" className="w-14 h-14 rounded-2xl object-cover" />
                            : c.farmer?.name?.[0]
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-gray-900 dark:text-white text-lg">{c.farmer?.name}</h3>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${config.badge}`}>{c.status}</span>
                          </div>
                          <p className="text-primary-600 dark:text-primary-400 font-semibold text-sm mt-1">📌 {c.topic}</p>
                          {c.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{c.description}</p>}
                          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><FiCalendar /> {new Date(c.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            <span className="flex items-center gap-1">
                              {c.mode === 'video' ? <FiVideo /> : <FiMessageSquare />}
                              <span className="capitalize">{c.mode}</span>
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-gray-600 dark:text-gray-300">₹{c.fee || 'Free'}</span>
                            {c.farmer?.location?.state && (
                              <span className="flex items-center gap-1"><FiMapPin /> {c.farmer.location.district || ''}, {c.farmer.location.state}</span>
                            )}
                            {c.farmer?.mobile && (
                              <span className="flex items-center gap-1"><FiUser /> {c.farmer.mobile}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 flex-shrink-0 sm:flex-col">
                        {c.status === 'pending' && (
                          <>
                            <button onClick={() => handleAction(c._id, 'accept')}
                              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transition-all shadow-sm">
                              <FiCheck /> Accept
                            </button>
                            <button onClick={() => { const r = prompt('Reason for rejection?'); if(r) handleAction(c._id, 'reject', r) }}
                              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all">
                              <FiX /> Reject
                            </button>
                          </>
                        )}
                        {(c.status === 'accepted' || c.status === 'confirmed' || c.status === 'ongoing') && (
                          <>
                            <Link to={`/expert/chat/${c.roomId}`}
                              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 transition-all shadow-sm">
                              <FiMessageSquare /> Open Chat
                            </Link>
                            <button onClick={() => handleAction(c._id, 'complete')}
                              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-all">
                              <FiCheckCircle /> Mark Done
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Rejection Reason */}
                    {c.status === 'rejected' && c.rejectionReason && (
                      <div className="mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30">
                        <p className="text-xs text-red-500 font-medium">Rejection Reason: <span className="text-red-700 dark:text-red-300">{c.rejectionReason}</span></p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Consultations
