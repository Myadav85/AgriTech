import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Package, PlusCircle, Store, LogOut, ShoppingBag, ChevronRight
} from 'lucide-react'

const links = [
  { to: '/seller/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/seller/products', icon: Package, label: 'My Products' },
  { to: '/seller/add-product', icon: PlusCircle, label: 'Add Product' },
  { to: '/seller/shop-profile', icon: Store, label: 'Shop Profile' },
  { to: '/marketplace', icon: ShoppingBag, label: 'Marketplace' },
]

const SellerSidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/seller/login')
  }

  return (
    <aside className="seller-sidebar">
      {/* Shop Header */}
      <div className="seller-sidebar-header">
        <div className="seller-shop-logo">
          {user?.shopLogo
            ? <img src={user.shopLogo} alt="Shop Logo" />
            : <span>{(user?.shopName || user?.name || 'S')[0].toUpperCase()}</span>
          }
        </div>
        <div className="seller-shop-info">
          <h3>{user?.shopName || 'My Shop'}</h3>
          <p>{user?.name}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="seller-sidebar-nav">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `seller-nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
            <ChevronRight size={14} className="nav-chevron" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className="seller-logout-btn" onClick={handleLogout}>
        <LogOut size={18} />
        <span>Logout</span>
      </button>
    </aside>
  )
}

export default SellerSidebar
