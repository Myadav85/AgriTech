import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SellerSidebar from '../../components/SellerSidebar'
import { getSellerProducts, addProduct, updateProduct } from '../../services/sellerService'
import { Save, Upload, X, Package, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['seed', 'fertilizer', 'pesticide', 'herbicide', 'equipment', 'other']
const UNITS = ['kg', 'gram', 'litre', 'ml', 'packet', 'bori', 'piece', 'set']

const CATEGORY_UNITS = {
  seed: ['kg', 'gram', 'packet', 'bori'],
  fertilizer: ['kg', 'bori', 'packet', 'litre', 'ml'],
  pesticide: ['litre', 'ml', 'gram', 'packet'],
  herbicide: ['litre', 'ml', 'gram', 'packet'],
  equipment: ['piece', 'set'],
  other: UNITS
}

const AddProduct = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('id')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!editId)
  const [previews, setPreviews] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [form, setForm] = useState({
    name: '', category: 'seed', price: '', stock: '', unit: 'kg',
    description: '', brand: '', discount: '', tags: '',
    unitValue: '', subUnit: 'kg'
  })
  const [files, setFiles] = useState([])

  // Load existing product for edit
  useEffect(() => {
    if (!editId) return
    const fetchProduct = async () => {
      try {
        const { data } = await getSellerProducts()
        const p = data.data.products.find(x => x._id === editId)
        if (p) {
          setForm({
            name: p.name, category: p.category, price: p.price, stock: p.stock,
            unit: p.unit || 'kg', description: p.description, brand: p.brand || '',
            discount: p.discount || '', tags: (p.tags || []).join(', '),
            unitValue: p.unitValue || '', subUnit: p.subUnit || 'kg'
          })
          setExistingImages(p.images || [])
        }
      } catch { toast.error('Could not load product') }
      finally { setFetching(false) }
    }
    fetchProduct()
  }, [editId])

  const handleChange = e => {
    const { name, value } = e.target
    // Numeric validation for price (digits + one decimal)
    if (name === 'price') {
      if (value !== '' && !/^\d*\.?\d*$/.test(value)) return
    }
    // Numeric validation for stock, discount, and unitValue (digits only)
    if (name === 'stock' || name === 'discount' || name === 'unitValue') {
      if (value !== '' && !/^\d*$/.test(value)) return
      if (name === 'discount' && value !== '' && parseInt(value) > 100) return
    }
    if (name === 'category') {
      const validUnits = CATEGORY_UNITS[value] || UNITS
      setForm(prev => ({ ...prev, category: value, unit: validUnits[0] }))
      return
    }
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleFiles = e => {
    const chosen = Array.from(e.target.files)
    setFiles(prev => [...prev, ...chosen])
    setPreviews(prev => [...prev, ...chosen.map(f => URL.createObjectURL(f))])
  }

  const removePreview = idx => {
    setFiles(prev => prev.filter((_, i) => i !== idx))
    setPreviews(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.name || !form.category || !form.price || form.stock === '') {
      toast.error('Name, category, price and stock are required'); return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      files.forEach(f => fd.append('images', f))
      if (editId) {
        await updateProduct(editId, fd)
        toast.success('Product updated! ✅')
      } else {
        await addProduct(fd)
        toast.success('Product added to your shop! 🌱')
      }
      navigate('/seller/products')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally { setLoading(false) }
  }

  if (fetching) return (
    <div className="seller-layout"><SellerSidebar />
      <main className="seller-main"><div className="seller-loading">Loading product...</div></main>
    </div>
  )

  return (
    <div className="seller-layout">
      <SellerSidebar />
      <main className="seller-main">
        <div className="seller-page-header">
          <div>
            <button className="seller-back-btn" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
            <h1>{editId ? 'Edit Product' : 'Add New Product'}</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="seller-product-form">
          {/* Basic Info */}
          <div className="seller-form-card">
            <h2 className="seller-form-card-title"><Package size={18} /> Product Information</h2>
            <div className="seller-form-row">
              <div className="seller-form-group seller-form-group--grow">
                <label>Product Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Wheat Seeds HYV" required />
              </div>
              <div className="seller-form-group">
                <label>Brand</label>
                <input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Pioneer" />
              </div>
            </div>

            <div className="seller-form-row">
              <div className="seller-form-group">
                <label>Category *</label>
                <select name="category" value={form.category} onChange={handleChange} required>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div className="seller-form-group">
                <label>Price (₹) *</label>
                <input name="price" type="text" value={form.price} onChange={handleChange} placeholder="0.00" required />
              </div>
              <div className="seller-form-group">
                <label>Unit</label>
                <select name="unit" value={form.unit} onChange={handleChange}>
                  {(CATEGORY_UNITS[form.category] || UNITS).map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              
              {/* Dynamic Unit Value (Size/Weight) */}
              {form.unit !== 'set' && form.unit !== 'piece' && (
                <div className="seller-form-group">
                  <label>
                    {form.unit === 'bori' ? 'Bori Weight (kg)' : 
                     form.unit === 'packet' ? 'Packet Size' : 
                     `Measure (${form.unit})`}
                  </label>
                  <div className="flex gap-2">
                    <input 
                      name="unitValue" 
                      value={form.unitValue} 
                      onChange={handleChange} 
                      placeholder="e.g. 50" 
                      className="w-20"
                    />
                    {form.unit === 'packet' && (
                      <select name="subUnit" value={form.subUnit} onChange={handleChange} className="w-24">
                        <option value="kg">kg</option>
                        <option value="gram">gram</option>
                      </select>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="seller-form-row">
              <div className="seller-form-group">
                <label>Stock Quantity *</label>
                <input name="stock" type="text" value={form.stock} onChange={handleChange} placeholder="0" required />
              </div>
              <div className="seller-form-group">
                <label>Discount (%)</label>
                <input name="discount" type="text" value={form.discount} onChange={handleChange} placeholder="0" />
              </div>
              <div className="seller-form-group seller-form-group--grow">
                <label>Tags (comma separated)</label>
                <input name="tags" value={form.tags} onChange={handleChange} placeholder="e.g. hybrid, kharif, organic" />
              </div>
            </div>

            <div className="seller-form-group">
              <label>Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={4} placeholder="Describe the product — usage, benefits, specifications..." required />
            </div>
          </div>

          {/* Image Upload */}
          <div className="seller-form-card">
            <h2 className="seller-form-card-title"><Upload size={18} /> Product Images</h2>
            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="seller-img-previews">
                {existingImages.map((img, i) => (
                  <div key={i} className="seller-img-preview">
                    <img src={img.url} alt={`Product ${i + 1}`} />
                    <span className="seller-img-existing-label">Existing</span>
                  </div>
                ))}
              </div>
            )}
            {/* New Previews */}
            {previews.length > 0 && (
              <div className="seller-img-previews">
                {previews.map((src, i) => (
                  <div key={i} className="seller-img-preview">
                    <img src={src} alt={`Preview ${i + 1}`} />
                    <button type="button" className="seller-img-remove" onClick={() => removePreview(i)}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <label className="seller-upload-zone">
              <Upload size={24} />
              <span>Click to upload images</span>
              <small>JPEG, PNG, WEBP — max 5MB each</small>
              <input type="file" accept="image/*" multiple onChange={handleFiles} hidden />
            </label>
          </div>

          <div className="seller-form-actions">
            <button type="button" onClick={() => navigate(-1)} className="seller-btn-outline">Cancel</button>
            <button type="submit" className="seller-btn-primary" disabled={loading}>
              {loading ? <span className="seller-btn-loader" /> : <><Save size={16} /> {editId ? 'Update Product' : 'Add Product'}</>}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default AddProduct
