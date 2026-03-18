import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'

const FertilizerManagement = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'fertilizer', description: '', govtPrice: 0, marketPrice: 0, stock: 0, unit: 'kg', brand: '' })

  const fetchProducts = async () => {
    try { const { data } = await api.get('/fertilizers'); setProducts(data.data.fertilizers) }
    catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchProducts() }, [])

  const handleSave = async () => {
    try {
      if (editProduct) { await api.put(`/admin/fertilizers/${editProduct._id}`, form); toast.success('Updated!') }
      else { await api.post('/admin/fertilizers', form); toast.success('Added!') }
      setShowForm(false); setEditProduct(null); fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try { await api.delete(`/admin/fertilizers/${id}`); toast.success('Deleted'); fetchProducts() }
    catch { toast.error('Failed to delete') }
  }

  const openEdit = (p) => { setForm({ name: p.name, category: p.category, description: p.description, govtPrice: p.govtPrice, marketPrice: p.marketPrice, stock: p.stock, unit: p.unit, brand: p.brand || '' }); setEditProduct(p); setShowForm(true) }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center justify-between mb-6">
            <h1 className="page-title">Fertilizer Management 🧪</h1>
            <button onClick={() => { setForm({ name: '', category: 'fertilizer', description: '', govtPrice: 0, marketPrice: 0, stock: 0, unit: 'kg', brand: '' }); setEditProduct(null); setShowForm(true) }} className="btn-primary"><FiPlus /> Add Product</button>
          </div>

          <div className="card">
            <div className="table-wrapper">
              <table className="w-full">
                <thead className="table-header"><tr>{['Product', 'Category', 'Govt Price', 'Market Price', 'Stock', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr></thead>
                <tbody>
                  {loading
                    ? <tr><td colSpan={6} className="text-center py-8 text-gray-400">Loading...</td></tr>
                    : products.length === 0
                      ? <tr><td colSpan={6} className="text-center py-8 text-gray-400">No products yet</td></tr>
                      : products.map(p => (
                        <tr key={p._id} className="table-row">
                          <td className="px-4 py-3"><p className="font-semibold text-sm text-gray-800 dark:text-white">{p.name}</p><p className="text-xs text-gray-400">{p.brand}</p></td>
                          <td className="px-4 py-3"><span className="badge-blue text-xs capitalize">{p.category}</span></td>
                          <td className="px-4 py-3 text-sm">₹{p.govtPrice}/{p.unit}</td>
                          <td className="px-4 py-3 font-bold text-primary-600 text-sm">₹{p.marketPrice}/{p.unit}</td>
                          <td className="px-4 py-3 text-sm">{p.stock} {p.unit}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button onClick={() => openEdit(p)} className="btn-ghost text-xs py-1.5 px-3 text-blue-500"><FiEdit2 /></button>
                              <button onClick={() => handleDelete(p._id)} className="btn-ghost text-xs py-1.5 px-3 text-red-500"><FiTrash2 /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-lg">
            <h2 className="section-title mb-4">{editProduct ? 'Edit' : 'Add'} Product</h2>
            <div className="space-y-3">
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Product Name" className="input-field" />
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-field">
                {['fertilizer', 'pesticide', 'herbicide', 'seed', 'equipment'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={3} className="input-field resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.govtPrice} onChange={e => setForm(p => ({ ...p, govtPrice: e.target.value }))} placeholder="Govt Price" type="number" className="input-field" />
                <input value={form.marketPrice} onChange={e => setForm(p => ({ ...p, marketPrice: e.target.value }))} placeholder="Market Price" type="number" className="input-field" />
                <input value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} placeholder="Stock" type="number" className="input-field" />
                <input value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))} placeholder="Unit (kg, L)" className="input-field" />
              </div>
              <input value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} placeholder="Brand" className="input-field" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowForm(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} className="btn-primary flex-1 justify-center">{editProduct ? 'Update' : 'Add Product'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FertilizerManagement
