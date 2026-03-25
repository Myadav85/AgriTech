import { useEffect, useState } from 'react'
import SellerSidebar from '../../components/SellerSidebar'
import { getShopProfile, updateShopProfile } from '../../services/sellerService'
import { useAuth } from '../../context/AuthContext'
import { Store, MapPin, Phone, Upload, Save, ImageIcon } from 'lucide-react'
import toast from 'react-hot-toast'

const ShopProfile = () => {
  const { updateUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [form, setForm] = useState({ name: '', shopName: '', shopAddress: '', shopContact: '' })
  const [bannerFile, setBannerFile] = useState(null)
  const [logoFile, setLogoFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState('')
  const [logoPreview, setLogoPreview] = useState('')
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    getShopProfile()
      .then(r => {
        const s = r.data.data.seller
        setProfile(s)
        setForm({
          name: s.name || '',
          shopName: s.shopName || '',
          shopAddress: s.shopAddress || '',
          shopContact: s.shopContact || ''
        })
        if (s.shopBanner) setBannerPreview(s.shopBanner)
        if (s.shopLogo) setLogoPreview(s.shopLogo)
      })
      .catch(() => toast.error('Could not load profile'))
      .finally(() => setFetching(false))
  }, [])

  const handleChange = e => {
    const { name, value } = e.target
    // Indian mobile number validation (digits only, max 10)
    if (name === 'shopContact') {
      if (value !== '' && !/^\d*$/.test(value)) return
      if (value.length > 10) return
    }
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleBanner = e => {
    const f = e.target.files[0]
    if (!f) return
    setBannerFile(f)
    setBannerPreview(URL.createObjectURL(f))
  }

  const handleLogo = e => {
    const f = e.target.files[0]
    if (!f) return
    setLogoFile(f)
    setLogoPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (bannerFile) fd.append('shopBanner', bannerFile)
      if (logoFile) fd.append('shopLogo', logoFile)
      const { data } = await updateShopProfile(fd)
      updateUser(data.data.seller)
      toast.success('Shop profile updated! 🏪')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setLoading(false) }
  }

  if (fetching) return (
    <div className="seller-layout"><SellerSidebar />
      <main className="seller-main"><div className="seller-loading">Loading profile...</div></main>
    </div>
  )

  return (
    <div className="seller-layout">
      <SellerSidebar />
      <main className="seller-main">
        <div className="seller-page-header">
          <div>
            <h1>Shop Profile</h1>
            <p className="seller-page-subtitle">Manage your shop details and branding</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="seller-product-form">
          {/* Banner */}
          <div className="seller-form-card">
            <h2 className="seller-form-card-title"><ImageIcon size={18} /> Shop Branding</h2>
            <div className="seller-banner-area">
              <div className="seller-banner-preview">
                {bannerPreview
                  ? <img src={bannerPreview} alt="Shop Banner" />
                  : <div className="seller-banner-placeholder"><ImageIcon size={40} /><span>Shop Banner</span></div>
                }
                <label className="seller-banner-upload-btn">
                  <Upload size={14} /> Upload Banner
                  <input type="file" accept="image/*" onChange={handleBanner} hidden />
                </label>
              </div>

              <div className="seller-logo-area">
                <div className="seller-logo-preview">
                  {logoPreview
                    ? <img src={logoPreview} alt="Shop Logo" />
                    : <div className="seller-logo-placeholder">{form.shopName?.[0]?.toUpperCase() || <Store size={24} />}</div>
                  }
                </div>
                <label className="seller-logo-upload-btn">
                  <Upload size={13} /> Logo
                  <input type="file" accept="image/*" onChange={handleLogo} hidden />
                </label>
                <small>Square image recommended</small>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="seller-form-card">
            <h2 className="seller-form-card-title"><Store size={18} /> Shop Details</h2>
            <div className="seller-form-row">
              <div className="seller-form-group">
                <label>Owner Name</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Your name" />
              </div>
              <div className="seller-form-group">
                <label><Store size={13} /> Shop Name</label>
                <input name="shopName" value={form.shopName} onChange={handleChange} placeholder="Ramesh Seed Store" />
              </div>
            </div>
            <div className="seller-form-group">
              <label><MapPin size={13} /> Shop Address</label>
              <textarea name="shopAddress" value={form.shopAddress} onChange={handleChange}
                rows={2} placeholder="Full address of your shop..." />
            </div>
            <div className="seller-form-group">
              <label><Phone size={13} /> Contact Number</label>
              <input name="shopContact" value={form.shopContact} onChange={handleChange} placeholder="Shop phone/WhatsApp number" />
            </div>
          </div>

          <div className="seller-form-actions">
            <button type="submit" className="seller-btn-primary" disabled={loading}>
              {loading ? <span className="seller-btn-loader" /> : <><Save size={16} /> Save Profile</>}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default ShopProfile
