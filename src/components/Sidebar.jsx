import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiGrid, FiPlus, FiList, FiPackage, FiActivity, FiClock,
  FiUsers, FiShoppingCart, FiCheckSquare, FiSettings, FiMessageSquare,
  FiCalendar, FiChevronLeft, FiChevronRight, FiSearch, FiShield
} from 'react-icons/fi'
import { GiPlantWatering, GiMedicines } from 'react-icons/gi'

const SIDEBAR_ITEMS = {
  farmer: [
    { icon: FiGrid, label: 'Dashboard', href: '/farmer/dashboard' },
    { icon: FiPlus, label: 'Sell Crop', href: '/farmer/sell-crop' },
    { icon: FiList, label: 'My Crops', href: '/farmer/my-crops' },
    { icon: FiPackage, label: 'Orders', href: '/farmer/orders' },
    { icon: GiPlantWatering, label: 'Disease Detection', href: '/farmer/disease-detection' },
    { icon: FiClock, label: 'Disease History', href: '/farmer/disease-history' },
    { icon: FiMessageSquare, label: 'Consult Expert', href: '/farmer/consult-expert' },
    { icon: GiMedicines, label: 'Marketplace', href: '/fertilizer' },
    { icon: FiUsers, label: 'Profile', href: '/farmer/profile' }
  ],
  buyer: [
    { icon: FiGrid, label: 'Dashboard', href: '/buyer/dashboard' },
    { icon: FiSearch, label: 'Browse Crops', href: '/buyer/browse' },
    { icon: FiPackage, label: 'My Orders', href: '/buyer/orders' },
    { icon: FiShoppingCart, label: 'Marketplace', href: '/fertilizer' }
  ],
  expert: [
    { icon: FiGrid, label: 'Dashboard', href: '/expert/dashboard' },
    { icon: FiCalendar, label: 'Consultations', href: '/expert/consultations' },
    { icon: FiActivity, label: 'Profile', href: '/farmer/profile' }
  ],
  admin: [
    { icon: FiGrid, label: 'Dashboard', href: '/admin/dashboard' },
    { icon: FiCheckSquare, label: 'Crop Approval', href: '/admin/crop-approval' },
    { icon: GiMedicines, label: 'Fertilizers', href: '/admin/fertilizers' },
    { icon: FiUsers, label: 'Users', href: '/admin/users' },
    { icon: FiShield, label: 'Settings', href: '/admin/settings' }
  ],
  seller: [
    { icon: FiGrid, label: 'Dashboard', href: '/seller/dashboard' },
    { icon: FiPackage, label: 'My Products', href: '/seller/products' },
    { icon: FiPlus, label: 'Add Product', href: '/seller/add-product' },
    { icon: FiUsers, label: 'Shop Profile', href: '/seller/shop-profile' },
    { icon: FiSearch, label: 'Seed Store', href: '/marketplace' }
  ]
}

const Sidebar = ({ isOpen, onClose }) => {
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAuth()
  const location = useLocation()
  const items = user ? (SIDEBAR_ITEMS[user.role] || []) : []

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}

      <aside className={`
        fixed left-0 top-16 bottom-0 z-40
        bg-white dark:bg-slate-800 border-r border-gray-100 dark:border-slate-700
        flex flex-col transition-all duration-300 shadow-lg
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${collapsed ? 'w-16' : 'w-64'}
      `}>
        {/* Collapse toggle (desktop) */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-6 w-6 h-6 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-full items-center justify-center shadow-sm hover:shadow-md transition-all z-10">
          {collapsed ? <FiChevronRight className="text-xs text-gray-500" /> : <FiChevronLeft className="text-xs text-gray-500" />}
        </button>

        {/* Role badge */}
        {!collapsed && (
          <div className="px-4 py-4 border-b border-gray-100 dark:border-slate-700">
            <span className={`badge text-xs font-bold uppercase tracking-wide ${
              user?.role === 'farmer' ? 'badge-green' :
              user?.role === 'buyer' ? 'badge-blue' :
              user?.role === 'expert' ? 'badge-yellow' : 'badge-red'
            }`}>
              {user?.role} Panel
            </span>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {items.map(({ icon: Icon, label, href }) => {
            const isActive = location.pathname === href
            return (
              <Link key={href} to={href} onClick={onClose}
                title={collapsed ? label : undefined}
                className={isActive ? 'sidebar-item-active' : 'sidebar-item'}>
                <Icon className={`text-xl flex-shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`} />
                {!collapsed && <span className="text-sm">{label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* User info at bottom */}
        {!collapsed && user && (
          <div className="px-4 py-4 border-t border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-primary-700 dark:text-primary-400">{user.name?.[0]?.toUpperCase()}</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-400 truncate">{user.mobile || user.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}

export default Sidebar
