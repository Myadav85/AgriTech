import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiStar, FiCalendar, FiMessageSquare, FiVideo } from 'react-icons/fi'

const ConsultExpert = () => {
  const [experts, setExperts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [booking, setBooking] = useState(null)
  const [form, setForm] = useState({ topic: '', description: '', scheduledAt: '', mode: 'chat' })

  useEffect(() => {
    api.get('/farmer/experts').then(r => setExperts(r.data.data.experts)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const handleBook = async () => {
    if (!form.topic || !form.scheduledAt) return toast.error('Fill topic and date')
    try {
      await api.post('/farmer/consultations', { expert: booking._id, ...form })
      toast.success('Consultation request sent!')
      setBooking(null)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-2">Consult an Expert 👨‍🔬</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Connect with verified agricultural experts for personalized advice</p>

          {loading
            ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="card h-48 animate-pulse bg-gray-100 dark:bg-slate-700" />)}</div>
            : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {experts.length
                  ? experts.map(e => (
                    <div key={e._id} className="card-hover">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xl font-bold text-primary-700">{e.name[0]}</div>
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">{e.name}</h3>
                          <p className="text-sm text-gray-500">{e.specialization}</p>
                          <div className="flex items-center gap-1">
                            <FiStar className="text-yellow-400 fill-yellow-400 text-xs" />
                            <span className="text-xs font-bold">{e.rating?.toFixed(1) || '4.8'}</span>
                            <span className="text-xs text-gray-400">({e.totalRatings || 0})</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
                        <span>📍 {e.location?.state}</span>
                        <span>·</span>
                        <span>💼 {e.experience} yrs</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-primary-600">₹{e.consultationFee || 'Free'}/session</span>
                        <button onClick={() => setBooking(e)} className="btn-primary text-sm py-2 px-4">Book Now</button>
                      </div>
                    </div>
                  ))
                  : <div className="col-span-3 card text-center py-16"><p className="text-gray-400">No experts available yet</p></div>}
              </div>
          }
        </div>
      </div>

      {/* Booking Modal */}
      {booking && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="section-title mb-4">Book Consultation with {booking.name}</h2>
            <div className="space-y-4">
              <div><label className="label">Topic *</label><input value={form.topic} onChange={e => setForm(p => ({ ...p, topic: e.target.value }))} placeholder="What do you need help with?" className="input-field" /></div>
              <div><label className="label">Description</label><textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3} placeholder="Describe your crop issue..." className="input-field resize-none" /></div>
              <div><label className="label">Preferred Date & Time *</label><input type="datetime-local" value={form.scheduledAt} onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))} className="input-field" /></div>
              <div>
                <label className="label">Consultation Mode</label>
                <div className="flex gap-3">
                  {[{ v: 'chat', icon: FiMessageSquare, l: 'Chat' }, { v: 'video', icon: FiVideo, l: 'Video' }, { v: 'both', icon: FiVideo, l: 'Both' }].map(({ v, l }) => (
                    <button key={v} onClick={() => setForm(p => ({ ...p, mode: v }))}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${form.mode === v ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-slate-600 text-gray-500'}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setBooking(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button onClick={handleBook} className="btn-primary flex-1 justify-center">Confirm Booking</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ConsultExpert
