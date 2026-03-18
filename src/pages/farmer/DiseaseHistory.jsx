import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'

const DiseaseHistory = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    api.get('/farmer/disease-history').then(r => setReports(r.data.data.reports)).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">Disease History 🔬</h1>
          {loading
            ? <p className="text-gray-400">Loading...</p>
            : reports.length === 0
              ? <div className="card text-center py-16"><p className="text-4xl mb-3">🌿</p><p className="text-gray-400">No disease reports yet</p></div>
              : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reports.map(r => (
                    <div key={r._id} className="card-hover cursor-pointer" onClick={() => setSelected(r)}>
                      <div className="h-40 rounded-xl overflow-hidden mb-4 bg-gray-100 dark:bg-slate-700">
                        <img src={r.image?.url} alt={r.diseaseName} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{r.diseaseName}</h3>
                          <p className="text-xs text-gray-400">{r.cropType || 'Unknown crop'}</p>
                        </div>
                        <span className={`badge text-xs ${r.isHealthy ? 'badge-green' : 'badge-red'}`}>{r.isHealthy ? 'Healthy' : 'Diseased'}</span>
                      </div>
                      <div className="flex justify-between mt-3 text-xs text-gray-400">
                        <span>Confidence: <strong className="text-primary-600">{r.confidence?.toFixed(0)}%</strong></span>
                        <span>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
          }

          {/* Detail modal */}
          {selected && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <img src={selected.image?.url} alt="" className="w-full h-48 object-cover rounded-xl mb-4" />
                <h2 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">{selected.diseaseName}</h2>
                <p className="text-sm text-gray-500 mb-4">Confidence: {selected.confidence?.toFixed(1)}%</p>
                {selected.remedies?.length > 0 && (
                  <><h3 className="font-semibold mb-2 text-gray-800 dark:text-white">Remedies:</h3>
                  <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-300 mb-4">{selected.remedies.map((r, i) => <li key={i}>• {r}</li>)}</ul></>
                )}
                <button onClick={() => setSelected(null)} className="btn-primary w-full justify-center">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DiseaseHistory
