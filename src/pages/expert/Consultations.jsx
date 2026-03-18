import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiMessageSquare } from 'react-icons/fi'

const Consultations = () => {
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [tab, setTab] = useState('pending')

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/expert/consultations', { params: { status: tab } })
      setConsultations(data.data.consultations)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [tab])

  const handleAction = async (id, action, reason = '') => {
    try {
      await api.put(`/expert/consultations/${id}`, { action, rejectionReason: reason })
      toast.success(`Consultation ${action}ed`)
      fetchData()
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed') }
  }

  const TABS = ['pending', 'accepted', 'completed', 'rejected']

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">Consultations 📅</h1>

          <div className="flex flex-wrap gap-2 mb-6">
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${tab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600'}`}>{t}</button>
            ))}
          </div>

          {loading ? <p className="text-gray-400">Loading...</p>
            : consultations.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-3">📅</p><p className="text-gray-400 capitalize">No {tab} consultations</p></div>
              : <div className="space-y-4">
                  {consultations.map(c => (
                    <div key={c._id} className="card">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center font-bold text-primary-700 text-lg">{c.farmer?.name?.[0]}</div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{c.farmer?.name}</h3>
                            <p className="text-sm text-primary-600 font-medium">{c.topic}</p>
                            <p className="text-xs text-gray-400 mt-0.5">📅 {new Date(c.scheduledAt).toLocaleString('en-IN')} · {c.mode} · ₹{c.fee}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {c.status === 'pending' && (
                            <>
                              <button onClick={() => handleAction(c._id, 'accept')} className="btn-primary text-sm py-2 px-4"><FiCheck /> Accept</button>
                              <button onClick={() => { const r = prompt('Rejection reason?'); if(r) handleAction(c._id, 'reject', r) }} className="btn-ghost text-red-500 text-sm py-2 px-4"><FiX /> Reject</button>
                            </>
                          )}
                          {c.status === 'accepted' && (
                            <>
                              <Link to={`/expert/chat/${c.roomId}`} className="btn-primary text-sm py-2 px-4"><FiMessageSquare /> Open Chat</Link>
                              <button onClick={() => handleAction(c._id, 'complete')} className="btn-outline text-sm py-2 px-4">Mark Done</button>
                            </>
                          )}
                        </div>
                      </div>
                      {c.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 pl-16">{c.description}</p>}
                    </div>
                  ))}
                </div>}
        </div>
      </div>
    </div>
  )
}

export default Consultations
