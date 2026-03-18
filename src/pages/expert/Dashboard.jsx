import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import { FiCalendar, FiDollarSign, FiStar, FiUsers } from 'react-icons/fi'

const ExpertDashboard = () => {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    api.get('/expert/dashboard').then(r => setData(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const stats = data ? [
    { label: 'Pending Requests', value: data.pending, icon: FiUsers, color: 'from-yellow-500 to-orange-500' },
    { label: 'Active Sessions', value: data.accepted, icon: FiCalendar, color: 'from-blue-500 to-indigo-600' },
    { label: 'Completed', value: data.completed, icon: FiStar, color: 'from-green-500 to-primary-600' },
    { label: 'Total Earnings', value: `₹${(data.totalEarnings || 0).toLocaleString()}`, icon: FiDollarSign, color: 'from-purple-500 to-pink-600' }
  ] : []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-8">
            <div><h1 className="page-title">Expert Dashboard 👨‍🔬</h1><p className="text-gray-500 dark:text-gray-400">Welcome, Dr. {user?.name?.split(' ')[0]}</p></div>
            <div className="flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 px-4 py-2 rounded-xl">
              <FiStar className="text-yellow-500 fill-yellow-500" />
              <span className="font-bold text-yellow-700 dark:text-yellow-400">{user?.rating?.toFixed(1) || '4.8'}</span>
              <span className="text-xs text-gray-500">({user?.totalRatings || 0} reviews)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="card h-24 animate-pulse bg-gray-100 dark:bg-slate-700" />)
              : stats.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="card flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0`}><Icon className="text-xl text-white" /></div>
                  <div><p className="text-xs text-gray-500 dark:text-gray-400">{label}</p><p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p></div>
                </div>
              ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="section-title mb-4">Upcoming Consultations</h2>
              {data?.upcomingConsultations?.length
                ? data.upcomingConsultations.map(c => (
                  <div key={c._id} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-bold text-primary-700 text-sm">{c.farmer?.name?.[0]}</div>
                      <div><p className="font-semibold text-sm text-gray-800 dark:text-white">{c.farmer?.name}</p><p className="text-xs text-gray-400">{c.topic}</p></div>
                    </div>
                    <div className="text-right"><p className="text-xs font-medium text-gray-600 dark:text-gray-300">{new Date(c.scheduledAt).toLocaleDateString('en-IN')}</p><span className="badge-blue text-xs">{c.mode}</span></div>
                  </div>
                ))
                : <p className="text-gray-400 text-sm text-center py-8">No upcoming consultations</p>}
              <Link to="/expert/consultations" className="btn-outline w-full justify-center mt-4">View All Requests</Link>
            </div>
            <div className="card">
              <h2 className="section-title mb-4">Profile Summary</h2>
              <div className="space-y-3 text-sm">
                {[['Specialization', user?.specialization || 'Not set'], ['Experience', `${user?.experience || 0} years`], ['Consultation Fee', `₹${user?.consultationFee || 0}/session`], ['Location', user?.location?.state || 'Not set']].map(([l, v]) => (
                  <div key={l} className="flex justify-between py-2 border-b border-gray-100 dark:border-slate-700"><span className="text-gray-500">{l}</span><span className="font-semibold text-gray-800 dark:text-white">{v}</span></div>
                ))}
              </div>
              <Link to="/farmer/profile" className="btn-primary w-full justify-center mt-4">Edit Profile</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExpertDashboard
