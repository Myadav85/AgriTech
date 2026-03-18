import { useState } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiSave } from 'react-icons/fi'

const MSP_DEFAULTS = [
  { crop: 'Wheat', price: 2275 }, { crop: 'Rice', price: 2183 }, { crop: 'Maize', price: 2090 },
  { crop: 'Soybean', price: 4600 }, { crop: 'Cotton', price: 7521 }, { crop: 'Mustard', price: 5650 }
]

const Settings = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [msp, setMsp] = useState(MSP_DEFAULTS)
  const [generalSettings, setGeneralSettings] = useState({
    platformName: 'AgriTech', supportEmail: 'support@agritech.in', supportPhone: '1800-XXX-XXXX',
    minCropPrice: 100, maxCropPrice: 100000, requireCropApproval: true, otpExpiry: 5
  })

  const handleSaveMSP = () => toast.success('MSP prices updated!')
  const handleSaveGeneral = () => toast.success('Settings saved!')

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-4xl mx-auto animate-fade-in">
          <h1 className="page-title mb-8">Platform Settings ⚙️</h1>

          <div className="space-y-6">
            {/* General */}
            <div className="card">
              <h2 className="section-title mb-4">General Settings</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label">Platform Name</label><input value={generalSettings.platformName} onChange={e => setGeneralSettings(p => ({ ...p, platformName: e.target.value }))} className="input-field" /></div>
                <div><label className="label">Support Email</label><input value={generalSettings.supportEmail} onChange={e => setGeneralSettings(p => ({ ...p, supportEmail: e.target.value }))} className="input-field" /></div>
                <div><label className="label">Support Phone</label><input value={generalSettings.supportPhone} onChange={e => setGeneralSettings(p => ({ ...p, supportPhone: e.target.value }))} className="input-field" /></div>
                <div><label className="label">OTP Expiry (minutes)</label><input value={generalSettings.otpExpiry} onChange={e => setGeneralSettings(p => ({ ...p, otpExpiry: e.target.value }))} type="number" className="input-field" /></div>
                <div><label className="label">Min Crop Price (₹)</label><input value={generalSettings.minCropPrice} type="number" onChange={e => setGeneralSettings(p => ({ ...p, minCropPrice: e.target.value }))} className="input-field" /></div>
                <div><label className="label">Max Crop Price (₹)</label><input value={generalSettings.maxCropPrice} type="number" onChange={e => setGeneralSettings(p => ({ ...p, maxCropPrice: e.target.value }))} className="input-field" /></div>
              </div>
              <label className="flex items-center gap-3 mt-4 cursor-pointer">
                <input type="checkbox" checked={generalSettings.requireCropApproval} onChange={e => setGeneralSettings(p => ({ ...p, requireCropApproval: e.target.checked }))} className="w-5 h-5 rounded accent-primary-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Require admin approval for crop listings</span>
              </label>
              <button onClick={handleSaveGeneral} className="btn-primary mt-4"><FiSave /> Save Settings</button>
            </div>

            {/* MSP Prices */}
            <div className="card">
              <h2 className="section-title mb-4">MSP Price Configuration</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Update Minimum Support Prices shown across the platform</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {msp.map((item, i) => (
                  <div key={item.crop} className="flex items-center gap-3">
                    <label className="label w-24 mb-0">{item.crop}</label>
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-3 text-gray-400 text-sm">₹</span>
                      <input value={item.price} onChange={e => setMsp(p => p.map((m, idx) => idx === i ? { ...m, price: Number(e.target.value) } : m))} type="number" className="input-field pl-7" />
                    </div>
                    <span className="text-xs text-gray-400">/Q</span>
                  </div>
                ))}
              </div>
              <button onClick={handleSaveMSP} className="btn-primary mt-4"><FiSave /> Update MSP Prices</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
