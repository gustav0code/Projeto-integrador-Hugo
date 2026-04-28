import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import {
  LayoutDashboard, Users, DollarSign, Package, Dumbbell,
  LogOut, Menu, X, Zap
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Membros', icon: Users },
  { to: '/admin/financial', label: 'Financeiro', icon: DollarSign },
  { to: '/admin/plans', label: 'Planos', icon: Package },
  { to: '/admin/exercises', label: 'Exercícios', icon: Dumbbell },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const sidebar = (
    <aside className="w-64 flex-shrink-0 h-full flex flex-col bg-[#0f0f1a] border-r border-white/5">
      <div className="p-4 border-b border-white/5 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
          <Zap size={16} className="text-brand-400" />
        </div>
        <div>
          <p className="font-bold text-sm text-gradient">GymSystem</p>
          <p className="text-xs text-white/30">Painel Admin</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
            onClick={() => setSidebarOpen(false)}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-brand-600/30 flex items-center justify-center text-xs font-bold text-brand-400">
            {user?.name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{user?.name}</p>
            <p className="text-xs text-white/30">Administrador</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-item w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
          <LogOut size={16} />
          Sair
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">{sidebar}</div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="w-64">{sidebar}</div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between p-3 border-b border-white/5 bg-[#0f0f1a]">
          <button onClick={() => setSidebarOpen(true)} className="p-1 text-white/60">
            <Menu size={20} />
          </button>
          <span className="text-sm font-bold text-gradient">GymSystem</span>
          <button onClick={handleLogout} className="p-1 text-white/60">
            <LogOut size={16} />
          </button>
        </div>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
