import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { FiSun, FiMoon, FiBell, FiChevronDown, FiLogOut, FiUser, FiSettings, FiMenu } from 'react-icons/fi'
import { GiWheat } from 'react-icons/gi'

const NAV_LINKS = {
  farmer: [
    { label: 'Dashboard', href: '/farmer/dashboard' },
    { label: 'Sell Crop', href: '/farmer/sell-crop' },
    { label: 'My Crops', href: '/farmer/my-crops' },
    { label: 'Disease Detection', href: '/farmer/disease-detection' },
    { label: 'Consult Expert', href: '/farmer/consult-expert' },
    { label: 'AgriShorts', href: '/shorts' },
    { label: 'Marketplace', href: '/marketplace' }
  ],
  buyer: [
    { label: 'Dashboard', href: '/buyer/dashboard' },
    { label: 'Browse Crops', href: '/buyer/browse' },
    { label: 'My Orders', href: '/buyer/orders' },
    { label: 'AgriShorts', href: '/shorts' },
    { label: 'Marketplace', href: '/marketplace' }
  ],
  expert: [
    { label: 'Dashboard', href: '/expert/dashboard' },
    { label: 'Consultations', href: '/expert/consultations' },
    { label: 'AgriShorts', href: '/shorts' }
  ],
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard' },
    { label: 'Crop Approval', href: '/admin/crop-approval' },
    { label: 'Users', href: '/admin/users' },
    { label: 'Fertilizers', href: '/admin/fertilizers' },
    { label: 'Settings', href: '/admin/settings' }
  ],
  seller: [
    { label: 'Dashboard', href: '/seller/dashboard' },
    { label: 'My Products', href: '/seller/products' },
    { label: 'Add Product', href: '/seller/add-product' },
    { label: 'Shop Profile', href: '/seller/shop-profile' },
    { label: 'Marketplace', href: '/marketplace' }
  ]
}

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const navigate = useNavigate()
  const links = user ? (NAV_LINKS[user.role] || []) : []

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const profileLinks = { 
    farmer: '/farmer/profile', 
    expert: '/farmer/profile', 
    buyer: '/buyer/profile', 
    seller: '/seller/shop-profile',
    admin: '/admin/settings'
  }
  const profilePath = user ? (profileLinks[user.role] || '/') : '/login'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20 dark:border-slate-700/50 h-16">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-heading font-bold text-xl text-primary-700 dark:text-primary-400">
          <GiWheat className="text-2xl text-primary-600" />
          <span>AgriTech</span>
          <span className="text-xs font-normal text-gray-400 hidden sm:block">किसान की ताकत</span>
        </Link>

        {/* Desktop Nav Links */}
        {user && (
          <div className="hidden lg:flex items-center gap-1">
            {links.map(link => (
              <Link key={link.href} to={link.href}
                className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all">
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button onClick={toggleTheme}
            className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all"
            title={isDark ? 'Light Mode' : 'Dark Mode'}>
            {isDark ? <FiSun className="text-lg" /> : <FiMoon className="text-lg" />}
          </button>

          {user ? (
            <>
              {/* Notifications */}
              <button className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all relative">
                <FiBell className="text-lg" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {/* Profile dropdown */}
              <div className="relative">
                <button onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition-all">
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center overflow-hidden">
                    {user.profilePhoto
                      ? <img src={user.profilePhoto} alt={user.name} className="w-full h-full object-cover" />
                      : <span className="text-sm font-bold text-primary-700 dark:text-primary-400">{user.name?.[0]?.toUpperCase()}</span>}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white leading-tight">{user.name}</p>
                    <p className="text-xs text-gray-400 capitalize">{user.role}</p>
                  </div>
                  <FiChevronDown className={`text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-12 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 py-2 z-50 animate-fade-in">
                    {user.role === 'admin' && (
                      <Link to="/admin/settings" onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700">
                        <FiSettings /> Settings
                      </Link>
                    )}
                    {(user.role === 'seller' || user.role === 'farmer' || user.role === 'buyer' || user.role === 'expert') && (
                      <Link to={profilePath} onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700">
                        <FiUser /> Profile
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100 dark:border-slate-700" />
                    <button onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full">
                      <FiLogOut /> Logout
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile menu */}
              <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700">
                <FiMenu className="text-xl" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
