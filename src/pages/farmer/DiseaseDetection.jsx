import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiUploadCloud, FiCamera, FiInfo, FiChevronRight } from 'react-icons/fi'

const SEVERITY_COLOR = { low: 'badge-green', medium: 'badge-yellow', high: 'badge-red', critical: 'badge-red' }

const DiseaseDetection = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [cropType, setCropType] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileRef = useRef()

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Please upload an image file')
    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true)
    } else if (e.type === 'dragleave') {
      setIsDragging(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleDetect = async () => {
    if (!selectedFile) return toast.error('Please upload a plant image')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('image', selectedFile)
      if (cropType) fd.append('cropType', cropType)
      const { data } = await api.post('/farmer/disease-detect', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      console.log('🔬 Disease Detection Response:', data);
      setResult(data.data.report)
      toast.success('Analysis complete!')
    } catch (err) { 
      console.error('❌ Detection Error:', err);
      toast.error(err.response?.data?.message || 'Detection failed') 
    }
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

              <div 
                onClick={() => fileRef.current?.click()}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`upload-zone cursor-pointer transition-all duration-200 ${preview ? 'p-2' : 'py-12'} ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 scale-[1.02]' : ''}`}
              >
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={e => handleFile(e.target.files[0])} />
                {preview
                  ? <div className="relative group">
                      <img src={preview} alt="preview" className="w-full h-56 object-cover rounded-xl" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                        <p className="text-white text-sm font-medium">Click or Drop to Change</p>
                      </div>
                    </div>
                  : <div className="text-center">
                      <FiUploadCloud className={`text-4xl mx-auto mb-3 transition-colors ${isDragging ? 'text-primary-600' : 'text-primary-400'}`} />
                      <p className="text-gray-600 dark:text-gray-400 font-medium">Drag & drop or <span className="text-primary-600">browse</span></p>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP · Max 5MB</p>
                    </div>
                }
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
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{result.diseaseName}</h3>
                      {result.detectedPlant && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
                          <span className="text-primary-500">🌾</span> Identified on: <span className="font-semibold text-gray-700 dark:text-gray-200">{result.detectedPlant}</span>
                        </p>
                      )}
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
                        <h3 className="font-semibold mb-3 text-gray-800 dark:text-white flex items-center gap-2">
                          <span className="text-xl">💊</span> Treatment & Medicine
                        </h3>
                        <div className="space-y-3">
                          <ul className="space-y-2">
                            {result.remedies.map((r, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300 bg-red-50/50 dark:bg-red-900/10 p-2.5 rounded-lg border border-red-100 dark:border-red-900/20">
                                <span className="text-red-500 font-bold mt-0.5">•</span>
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                          
                          {result.organicRemedies?.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                              <h4 className="font-semibold mb-2 text-gray-800 dark:text-white flex items-center gap-2">
                                <span className="text-lg">🌿</span> Organic Options
                              </h4>
                              <ul className="space-y-2">
                                {result.organicRemedies.map((r, i) => (
                                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300 bg-green-50/50 dark:bg-green-900/10 p-2.5 rounded-lg border border-green-100 dark:border-green-900/20">
                                    <span className="text-green-500 font-bold mt-0.5">♦</span>
                                    <span>{r}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {!result.isHealthy && (
                      <div className="card bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-slate-800 border-primary-100 dark:border-primary-900/30">
                        <div className="flex items-start gap-3">
                          <div className="bg-primary-100 dark:bg-primary-900/50 p-2.5 rounded-full text-primary-600 dark:text-primary-400">
                            <FiInfo size={24} />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Need Expert Advice?</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                              AI suggests these treatments, but for serious infections, we recommend consulting a verified agricultural expert for a personalized plan.
                            </p>
                            <Link 
                              to="/farmer/consult-expert" 
                              className="btn-primary py-2 px-4 shadow-sm hover:translate-y-[-1px]"
                            >
                              Talk to an Expert
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}

                    {result.isHealthy && (
                      <div className="card text-center py-10 bg-green-50/30 dark:bg-green-900/10 border-green-100 dark:border-green-900/20">
                        <div className="text-5xl mb-4">🌻</div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Your plant looks great!</h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                          No diseases were detected. Keep up the good work with regular watering and nutrients.
                        </p>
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
