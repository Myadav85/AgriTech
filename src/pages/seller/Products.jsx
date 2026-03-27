import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import SellerSidebar from '../../components/SellerSidebar'
import { getSellerProducts, deleteProduct } from '../../services/sellerService'
import { PlusCircle, Edit2, Trash2, Search, Filter, Package, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'seed', 'fertilizer', 'pesticide', 'herbicide', 'equipment', 'other']

const SellerProducts = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [deletingId, setDeletingId] = useState(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (category && category !== 'All') params.category = category
      if (search) params.search = search
      const { data } = await getSellerProducts(params)
      let prods = data.data.products
      if (searchParams.get('filter') === 'lowstock') prods = prods.filter(p => p.stock > 0 && p.stock <= 10)
      setProducts(prods)
    } catch { toast.error('Failed to load products') }
    finally { setLoading(false) }
  }, [category, search, searchParams])

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts()
    }, 500)
    return () => clearTimeout(timer)
  }, [search, category, fetchProducts])

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await deleteProduct(id)
      toast.success('Product deleted')
      setProducts(prev => prev.filter(p => p._id !== id))
    } catch { toast.error('Delete failed') }
    finally { setDeletingId(null) }
  }

  const stockBadge = (stock) => {
    if (stock === 0) return <span className="seller-badge seller-badge--danger">Out of Stock</span>
    if (stock <= 10) return <span className="seller-badge seller-badge--warning">Low: {stock}</span>
    return <span className="seller-badge seller-badge--success">In Stock: {stock}</span>
  }

  return (
    <div className="seller-layout">
      <SellerSidebar />
      <main className="seller-main">
        <div className="seller-page-header">
          <div>
            <h1>My Products</h1>
            <p className="seller-page-subtitle">{products.length} product{products.length !== 1 ? 's' : ''} found</p>
          </div>
          <Link to="/seller/add-product" className="seller-btn-primary">
            <PlusCircle size={16} /> Add Product
          </Link>
        </div>

        {/* Filters */}
        <div className="seller-filters">
          <div className="seller-search-box">
            <Search size={16} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products..." onKeyDown={e => e.key === 'Enter' && fetchProducts()}
            />
          </div>
          <div className="seller-category-pills">
            <Filter size={15} />
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`seller-pill${category === cat ? ' active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="seller-products-grid">
            {[...Array(6)].map((_, i) => <div key={i} className="seller-product-card seller-skeleton" style={{ height: 260 }} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="seller-empty">
            <Package size={48} />
            <h3>No products yet</h3>
            <p>Start adding products to your shop!</p>
            <Link to="/seller/add-product" className="seller-btn-primary">Add First Product</Link>
          </div>
        ) : (
          <div className="seller-products-grid">
            {products.map(product => (
              <div key={product._id} className="seller-product-card">
                <div className="seller-product-img">
                  {product.images?.[0]?.url
                    ? <img src={product.images[0].url} alt={product.name} />
                    : <div className="seller-product-img-placeholder"><Package size={32} /></div>
                  }
                  <span className="seller-product-category">{product.category}</span>
                  {product.stock <= 10 && <AlertTriangle size={14} className="seller-product-low-stock-icon" />}
                </div>
                <div className="seller-product-body">
                  <h3>{product.name}</h3>
                  {product.brand && <p className="seller-product-brand">{product.brand}</p>}
                  <p className="seller-product-desc">{product.description}</p>
                  <div className="seller-product-meta">
                    <span className="seller-product-price">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    <div className="seller-product-unit-info">
                      <Package size={12} />
                      <span>
                        {product.unitValue 
                          ? (product.unit === 'bori' ? `Bori (${product.unitValue} kg)` : product.unit === 'packet' ? `Packet (${product.unitValue} ${product.subUnit || 'kg'})` : `${product.unitValue} ${product.unit}`) 
                          : (product.unit || 'kg')
                        }
                      </span>
                    </div>
                  </div>
                  <div className="seller-product-stock-badge">
                    {stockBadge(product.stock)}
                  </div>
                </div>
                <div className="seller-product-actions">
                  <button
                    className="seller-btn-icon seller-btn-icon--edit"
                    onClick={() => navigate(`/seller/add-product?id=${product._id}`)}
                  >
                    <Edit2 size={15} /> Edit
                  </button>
                  <button
                    className="seller-btn-icon seller-btn-icon--delete"
                    onClick={() => handleDelete(product._id, product.name)}
                    disabled={deletingId === product._id}
                  >
                    <Trash2 size={15} /> {deletingId === product._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default SellerProducts
