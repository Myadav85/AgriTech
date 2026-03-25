import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import SellerSidebar from '../../components/SellerSidebar'
import { getSellerDashboard } from '../../services/sellerService'
import { Package, AlertTriangle, TrendingUp, PlusCircle, Store, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'

const SellerDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getSellerDashboard()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    {
      label: 'Total Products', value: stats?.total ?? 0,
      icon: Package, color: 'var(--seller-green)', bg: 'rgba(34,197,94,0.12)'
    },
    {
      label: 'Low Stock Alert', value: stats?.lowStock ?? 0,
      icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',
      note: 'Items with stock ≤ 10'
    },
    {
      label: 'Out of Stock', value: stats?.outOfStock ?? 0,
      icon: ShoppingBag, color: '#ef4444', bg: 'rgba(239,68,68,0.12)'
    },
    {
      label: 'Inventory Value', value: `₹${(stats?.totalValue ?? 0).toLocaleString('en-IN')}`,
      icon: TrendingUp, color: '#6366f1', bg: 'rgba(99,102,241,0.12)'
    },
  ]

  return (
    <div className="seller-layout">
      <SellerSidebar />
      <main className="seller-main">
        {/* Header */}
        <div className="seller-page-header">
          <div>
            <h1>Welcome back, {user?.name?.split(' ')[0] || 'Dukandar'} 👋</h1>
            <p className="seller-page-subtitle">
              <Store size={14} /> {user?.shopName || 'Your Shop'} — Dashboard Overview
            </p>
          </div>
          <Link to="/seller/add-product" className="seller-btn-primary">
            <PlusCircle size={16} /> Add Product
          </Link>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="seller-stats-grid">
            {[...Array(4)].map((_, i) => <div key={i} className="seller-stat-card seller-skeleton" />)}
          </div>
        ) : (
          <div className="seller-stats-grid">
            {cards.map(({ label, value, icon: Icon, color, bg, note }) => (
              <div key={label} className="seller-stat-card" style={{ '--card-color': color, '--card-bg': bg }}>
                <div className="seller-stat-icon"><Icon size={22} /></div>
                <div className="seller-stat-info">
                  <span className="seller-stat-value">{value}</span>
                  <span className="seller-stat-label">{label}</span>
                  {note && <span className="seller-stat-note">{note}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="seller-section">
          <h2 className="seller-section-title">Quick Actions</h2>
          <div className="seller-quick-actions">
            <Link to="/seller/add-product" className="seller-quick-card">
              <PlusCircle size={24} />
              <span>Add New Product</span>
            </Link>
            <Link to="/seller/products" className="seller-quick-card">
              <Package size={24} />
              <span>Manage Products</span>
            </Link>
            <Link to="/seller/shop-profile" className="seller-quick-card">
              <Store size={24} />
              <span>Shop Profile</span>
            </Link>
            <Link to="/marketplace" className="seller-quick-card">
              <ShoppingBag size={24} />
              <span>View Marketplace</span>
            </Link>
          </div>
        </div>

        {/* Low Stock Warning */}
        {stats?.lowStock > 0 && (
          <div className="seller-alert seller-alert--warning">
            <AlertTriangle size={18} />
            <div>
              <strong>{stats.lowStock} product{stats.lowStock > 1 ? 's' : ''}</strong> running low on stock.{' '}
              <Link to="/seller/products?filter=lowstock">Update stock →</Link>
            </div>
          </div>
        )}
        {stats?.outOfStock > 0 && (
          <div className="seller-alert seller-alert--danger">
            <AlertTriangle size={18} />
            <div>
              <strong>{stats.outOfStock} product{stats.outOfStock > 1 ? 's' : ''}</strong> are out of stock and hidden from buyers.{' '}
              <Link to="/seller/products">Restock now →</Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default SellerDashboard
