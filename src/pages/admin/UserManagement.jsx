import { useState, useEffect } from 'react'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import toast from 'react-hot-toast'
import { FiSearch, FiShield, FiLock } from 'react-icons/fi'

const ROLES = ['', 'farmer', 'buyer', 'expert', 'admin']
const BADGE_MAP = { farmer: 'badge-green', buyer: 'badge-blue', expert: 'badge-yellow', admin: 'badge-red' }

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filters, setFilters] = useState({ role: '', search: '', isBlocked: '' })

  const fetchUsers = async () => {
    setLoading(true)
    const params = { ...filters }
    if (!params.role) delete params.role
    if (!params.search) delete params.search
    if (!params.isBlocked) delete params.isBlocked
    try { const { data } = await api.get('/admin/users', { params }); setUsers(data.data.users) }
    catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [filters])

  const handleVerify = async (id) => {
    try { await api.put(`/admin/users/${id}/verify`); toast.success('User verified!'); fetchUsers() }
    catch { toast.error('Failed') }
  }

  const handleBlock = async (id, isBlocked) => {
    try { await api.put(`/admin/users/${id}/block`); toast.success(isBlocked ? 'User unblocked' : 'User blocked'); fetchUsers() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:ml-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <h1 className="page-title mb-6">User Management 👥</h1>

          <div className="card mb-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[160px]"><FiSearch className="absolute left-3 top-3.5 text-gray-400" /><input value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value }))} placeholder="Search users..." className="input-field pl-10" /></div>
              <select value={filters.role} onChange={e => setFilters(p => ({ ...p, role: e.target.value }))} className="input-field w-36">{ROLES.map(r => <option key={r} value={r}>{r || 'All Roles'}</option>)}</select>
              <select value={filters.isBlocked} onChange={e => setFilters(p => ({ ...p, isBlocked: e.target.value }))} className="input-field w-36">
                <option value="">All Status</option><option value="false">Active</option><option value="true">Blocked</option>
              </select>
            </div>
          </div>

          <div className="card">
            <div className="table-wrapper">
              <table className="w-full">
                <thead className="table-header"><tr>{['User', 'Role', 'Mobile', 'Verified', 'Status', 'Joined', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={7} className="text-center py-8 text-gray-400">Loading users...</td></tr>
                    : users.length === 0 ? <tr><td colSpan={7} className="text-center py-8 text-gray-400">No users found</td></tr>
                    : users.map(u => (
                      <tr key={u._id} className="table-row">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-sm font-bold text-primary-700">{u.name[0]}</div>
                            <div><p className="font-semibold text-sm text-gray-800 dark:text-white">{u.name}</p><p className="text-xs text-gray-400">{u.email || ''}</p></div>
                          </div>
                        </td>
                        <td className="px-4 py-3"><span className={`badge capitalize ${BADGE_MAP[u.role] || 'badge-gray'}`}>{u.role}</span></td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{u.mobile}</td>
                        <td className="px-4 py-3"><span className={`badge ${u.isVerified ? 'badge-green' : 'badge-yellow'}`}>{u.isVerified ? '✓ Yes' : 'No'}</span></td>
                        <td className="px-4 py-3"><span className={`badge ${u.isBlocked ? 'badge-red' : 'badge-green'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></td>
                        <td className="px-4 py-3 text-xs text-gray-400">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {!u.isVerified && <button onClick={() => handleVerify(u._id)} className="btn-ghost text-xs py-1.5 px-2 text-green-500" title="Verify"><FiShield /></button>}
                            <button onClick={() => handleBlock(u._id, u.isBlocked)} className={`btn-ghost text-xs py-1.5 px-2 ${u.isBlocked ? 'text-green-500' : 'text-red-500'}`} title={u.isBlocked ? 'Unblock' : 'Block'}><FiLock /></button>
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
    </div>
  )
}

export default UserManagement
