import { useState, useRef } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiUploadCloud, FiCamera } from 'react-icons/fi'

const SEVERITY_COLOR = { low: 'badge-green', medium: 'badge-yellow', high: 'badge-red', critical: 'badge-red' }

const DiseaseDetection = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [cropType, setCropType] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  const handleFile = (file) => {
    if (!file) return
    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
  }

  const handleDetect = async () => {
    if (!selectedFile) return toast.error('Please upload a plant image')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('image', selectedFile)
      if (cropType) fd.append('cropType', cropType)
      const { data } = await api.post('/farmer/disease-detect', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setResult(data.data.report)
      toast.success('Analysis complete!')
    } catch (err) { toast.error(err.response?.data?.message || 'Detection failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-4xl mx-auto animate-fade-in">
          <div className="mb-8">
            <h1 className="page-title">🔬 AI Disease Detection</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Upload a photo of your plant to detect diseases and get treatment recommendations</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Upload panel */}
            <div className="card space-y-4">
              <h2 className="section-title">Upload Plant Photo</h2>

              <div onClick={() => fileRef.current?.click()}
                className={`upload-zone cursor-pointer ${preview ? 'p-2' : 'py-12'}`}>
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={e => handleFile(e.target.files[0])} />
                {preview
                  ? <img src={preview} alt="preview" className="w-full h-56 object-cover rounded-xl" />
                  : <><FiCamera className="text-4xl text-primary-400 mx-auto mb-3" /><p className="text-gray-600 dark:text-gray-400 font-medium">Tap to take photo or upload</p><p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP · Max 5MB</p></>}
              </div>

              <div>
                <label className="label">Crop Type (optional)</label>
                <input value={cropType} onChange={e => setCropType(e.target.value)} placeholder="e.g., Wheat, Rice, Tomato" className="input-field" />
              </div>

              <button onClick={handleDetect} disabled={!selectedFile || loading}
                className="btn-primary w-full justify-center py-3">
                {loading ? '🔍 Analyzing...' : '🔬 Detect Disease'}
              </button>

              {loading && (
                <div className="text-center py-4">
                  <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-500">AI is analyzing your plant...</p>
                </div>
              )}
            </div>

            {/* Result panel */}
            <div className="space-y-4">
              {!result
                ? <div className="card flex flex-col items-center justify-center py-20 text-center">
                    <div className="text-6xl mb-4">🌿</div>
                    <p className="text-gray-400 font-medium">Detection results will appear here</p>
                    <p className="text-sm text-gray-300 dark:text-gray-500 mt-1">Upload a photo to get started</p>
                  </div>
                : <>
                    <div className={`card border-2 ${result.isHealthy ? 'border-green-400' : 'border-red-400'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="section-title">{result.isHealthy ? '✅ Healthy Plant!' : '⚠️ Disease Detected'}</h2>
                        {result.severity && <span className={`badge ${SEVERITY_COLOR[result.severity]}`}>{result.severity}</span>}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{result.diseaseName}</h3>
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-500">AI Confidence</span>
                          <span className="font-bold text-primary-600">{result.confidence?.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2.5">
                          <div className="bg-primary-500 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${result.confidence}%` }} />
                        </div>
                      </div>
                    </div>

                    {!result.isHealthy && result.remedies?.length > 0 && (
                      <div className="card">
                        <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">💊 Treatment Remedies</h3>
                        <ul className="space-y-2">{result.remedies.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"><span className="text-primary-500 mt-0.5">•</span>{r}</li>)}</ul>
                        {result.organicRemedies?.length > 0 && (
                          <><h4 className="font-semibold mt-4 mb-2 text-gray-800 dark:text-white">🌿 Organic Options</h4>
                          <ul className="space-y-2">{result.organicRemedies.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300"><span className="text-green-500 mt-0.5">♦</span>{r}</li>)}</ul></>
                        )}
                      </div>
                    )}

                    {result.fertilizers?.length > 0 && (
                      <div className="card">
                        <h3 className="font-semibold mb-3 text-gray-800 dark:text-white">🧪 Recommended Fertilizers</h3>
                        <div className="space-y-3">
                          {result.fertilizers.map((f, i) => (
                            <div key={i} className="p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                              <p className="font-semibold text-sm text-gray-800 dark:text-white">{f.name}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Dosage: {f.dosage} · {f.applicationMethod}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiseaseDetection
