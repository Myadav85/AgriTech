import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMarketplace } from '../../services/sellerService'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import { Search, Filter, ShoppingBag, Store, Tag, AlertTriangle, Package } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'seed', 'fertilizer', 'pesticide', 'herbicide', 'equipment', 'other']

const MarketplaceList = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [total, setTotal] = useState(0)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (category !== 'All') params.category = category
      if (search) params.search = search
      const { data } = await getMarketplace(params)
      setProducts(data.data.products)
      setTotal(data.data.total)
    } catch { toast.error('Failed to load marketplace') }
    finally { setLoading(false) }
  }, [category, search])

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts()
    }, 500)
    return () => clearTimeout(timer)
  }, [search, category, fetchProducts])

  const stockBadge = (stock) => {
    if (stock === 0) return <span className="mkt-badge mkt-badge--danger">Out of Stock</span>
    if (stock <= 10) return <span className="mkt-badge mkt-badge--warning">Low Stock</span>
    return <span className="mkt-badge mkt-badge--success">In Stock</span>
  }

  return (
    <div className="mkt-page">
      <Navbar />

      {/* Hero */}
      <div className="mkt-hero">
        <div className="mkt-hero-content">
          <h1>🌾 Krishi Seed Store</h1>
          <p>Browse seeds, fertilizers, pesticides & farming equipment from verified local shops</p>
          <div className="mkt-hero-search">
            <Search size={18} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products, brands..."
              onKeyDown={e => e.key === 'Enter' && fetchProducts()}
            />
            <button onClick={fetchProducts} className="mkt-search-btn">Search</button>
          </div>
        </div>
      </div>

      <div className="mkt-container">
        {/* Filters */}
        <div className="mkt-filters">
          <div className="mkt-filter-label"><Filter size={15} /> Category</div>
          <div className="mkt-pills">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`mkt-pill${category === cat ? ' active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
          <span className="mkt-count">{total} product{total !== 1 ? 's' : ''} found</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mkt-grid">
            {[...Array(8)].map((_, i) => <div key={i} className="mkt-card seller-skeleton" style={{ height: 300 }} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="seller-empty">
            <Package size={48} />
            <h3>No products found</h3>
            <p>Try adjusting your search or category filter</p>
          </div>
        ) : (
          <div className="mkt-grid">
            {products.map(product => (
              <div
                key={product._id}
                className="mkt-card"
                onClick={() => navigate(`/marketplace/${product._id}`)}
              >
                <div className="mkt-card-img">
                  {product.images?.[0]?.url
                    ? <img src={product.images[0].url} alt={product.name} />
                    : <div className="mkt-img-placeholder"><Package size={36} /></div>
                  }
                  <span className="mkt-card-cat"><Tag size={11} /> {product.category}</span>
                  {product.discount > 0 && <span className="mkt-card-discount">{product.discount}% OFF</span>}
                </div>
                <div className="mkt-card-body">
                  <h3>{product.name}</h3>
                  {product.brand && <p className="mkt-card-brand">{product.brand}</p>}
                  <p className="mkt-card-desc">{product.description.slice(0, 70)}...</p>
                  <div className="mkt-card-meta">
                    <div className="mkt-card-price-container" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span className="mkt-card-price" style={{ color: '#22c55e', fontSize: '1.2rem', fontWeight: '800' }}>
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="mkt-card-unit" style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                        {product.unitValue 
                          ? (product.unit === 'bori' ? `Bori (${product.unitValue} kg)` : product.unit === 'packet' ? `Packet (${product.unitValue} ${product.subUnit || 'kg'})` : `${product.unitValue} ${product.unit}`)
                          : (product.unit || 'kg')
                        }
                      </span>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      {stockBadge(product.stock)}
                    </div>
                  </div>
                  {product.seller && (
                    <div className="mkt-card-shop">
                      <span><Store size={11} /> {product.seller.shopName || product.seller.name}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MarketplaceList
