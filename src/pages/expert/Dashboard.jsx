import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiCalendar, FiDollarSign, FiStar, FiUsers, FiArrowRight, FiCheckCircle, FiClock, FiTrendingUp, FiMessageSquare, FiAlertCircle } from 'react-icons/fi'
import { GiMedicines } from 'react-icons/gi'

const ExpertDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/expert/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const stats = data ? [
    { label: 'Pending Requests', value: data.pending, icon: FiClock, color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Active Sessions', value: data.accepted, icon: FiMessageSquare, color: 'from-blue-400 to-indigo-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Completed', value: data.completed, icon: FiCheckCircle, color: 'from-emerald-400 to-green-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Total Earnings', value: `₹${(data.totalEarnings || 0).toLocaleString('en-IN')}`, icon: FiDollarSign, color: 'from-violet-400 to-purple-600', bg: 'bg-violet-50 dark:bg-violet-900/20' }
  ] : []

  const profileComplete = user?.specialization && user?.experience > 0

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">

          {/* Welcome Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-500 to-green-600 p-8 mb-8 text-white">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-20 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-bold">
                    {user?.profilePhoto 
                      ? <img src={user.profilePhoto} alt="" className="w-14 h-14 rounded-2xl object-cover" />
                      : user?.name?.[0]?.toUpperCase()
                    }
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">Welcome, Dr. {user?.name?.split(' ')[0]} 👨‍⚕️</h1>
                    <p className="text-green-100 text-sm mt-0.5">{user?.specialization || 'Agricultural Expert'} · {user?.experience || 0} yrs experience</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-white/20 backdrop-blur-sm px-5 py-3 rounded-xl text-center">
                  <div className="flex items-center gap-1.5">
                    <FiStar className="text-yellow-300 fill-yellow-300" />
                    <span className="text-2xl font-bold">{user?.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                  <p className="text-xs text-green-100 mt-0.5">{user?.totalRatings || 0} reviews</p>
                </div>
                <Link to="/expert/profile" className="bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all px-5 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2">
                  Edit Profile <FiArrowRight />
                </Link>
              </div>
            </div>
          </div>

          {/* Profile Incomplete Warning */}
          {!profileComplete && (
            <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex items-start gap-3">
              <FiAlertCircle className="text-amber-500 text-xl flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-800 dark:text-amber-300">Complete Your Profile</p>
                <p className="text-sm text-amber-600 dark:text-amber-400 mt-0.5">Farmers can only see your profile after you add your specialization, experience, and consultation fee.</p>
                <Link to="/expert/profile" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-700 dark:text-amber-300 mt-2 hover:underline">
                  Complete Profile Now <FiArrowRight />
                </Link>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="card h-28 animate-pulse bg-gray-100 dark:bg-slate-700 rounded-2xl" />)
              : stats.map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className={`${bg} rounded-2xl p-5 border border-gray-100/50 dark:border-slate-700/50 transition-all hover:scale-[1.02]`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                    <Icon className="text-lg text-white" />
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
                </div>
              ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Upcoming Consultations */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FiCalendar className="text-primary-500" /> Upcoming Consultations
                </h2>
                <span className="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2.5 py-1 rounded-full font-semibold">
                  {data?.upcomingConsultations?.length || 0} upcoming
                </span>
              </div>
              {data?.upcomingConsultations?.length
                ? <div className="space-y-3">
                    {data.upcomingConsultations.map(c => (
                      <div key={c._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center font-bold text-white text-sm">
                            {c.farmer?.name?.[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-gray-800 dark:text-white">{c.farmer?.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{c.topic}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                            {new Date(c.scheduledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block ${
                            c.mode === 'video' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' :
                            c.mode === 'both' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' :
                            'bg-green-100 dark:bg-green-900/30 text-green-600'
                          }`}>{c.mode}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                : <div className="text-center py-10">
                    <p className="text-4xl mb-3">📅</p>
                    <p className="text-gray-400 text-sm">No upcoming consultations</p>
                    <p className="text-xs text-gray-300 dark:text-gray-500 mt-1">Wait for farmers to book you!</p>
                  </div>
              }
              <Link to="/expert/consultations" className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-all">
                View All Requests <FiArrowRight />
              </Link>
            </div>

            {/* Profile Summary */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-5">
                <FiUsers className="text-primary-500" /> Profile Summary
              </h2>
              <div className="space-y-1">
                {[
                  ['🔬', 'Specialization', user?.specialization || 'Not set'],
                  ['💼', 'Experience', `${user?.experience || 0} years`],
                  ['💰', 'Consultation Fee', user?.consultationFee ? `₹${user.consultationFee}/session` : 'Free'],
                  ['📍', 'Location', user?.location?.state ? `${user.location.district || ''}, ${user.location.state}` : 'Not set'],
                  ['📞', 'Mobile', user?.mobile || 'Not set'],
                  ['📧', 'Email', user?.email || 'Not set'],
                  ['✅', 'Status', user?.isVerified ? 'Verified' : 'Pending Verification']
                ].map(([emoji, l, v]) => (
                  <div key={l} className="flex items-center justify-between py-3 border-b border-gray-50 dark:border-slate-700/50 last:border-0">
                    <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <span>{emoji}</span> {l}
                    </span>
                    <span className={`text-sm font-semibold ${
                      v === 'Not set' || v === 'Pending Verification' 
                        ? 'text-amber-500' 
                        : v === 'Verified' 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-gray-800 dark:text-white'
                    }`}>{v}</span>
                  </div>
                ))}
              </div>
              <Link to="/expert/profile" className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-emerald-500 hover:from-primary-600 hover:to-emerald-600 transition-all shadow-sm">
                Edit Profile <FiArrowRight />
              </Link>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800 rounded-2xl border border-blue-100 dark:border-slate-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <FiTrendingUp className="text-blue-500" /> Tips to Get More Consultations
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { tip: 'Complete your profile with specialization & experience', icon: '📝' },
                { tip: 'Respond quickly to consultation requests', icon: '⚡' },
                { tip: 'Provide detailed prescriptions to get better ratings', icon: '⭐' }
              ].map(({ tip, icon }) => (
                <div key={tip} className="flex items-start gap-3 bg-white dark:bg-slate-700/50 p-3 rounded-xl">
                  <span className="text-xl">{icon}</span>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default ExpertDashboard
