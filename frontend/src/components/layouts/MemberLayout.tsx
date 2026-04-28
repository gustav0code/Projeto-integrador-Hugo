import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Home, Dumbbell, Clock, Trophy, User, LogOut, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { membersApi } from '../../services/api'
import type { Member } from '../../types'

const navItems = [
  { to: '/member', label: 'Início', icon: Home, end: true },
  { to: '/member/workout', label: 'Treinar', icon: Dumbbell },
  { to: '/member/history', label: 'Histórico', icon: Clock },
  { to: '/member/ranking', label: 'Ranking', icon: Trophy },
  { to: '/member/profile', label: 'Perfil', icon: User },
]

export default function MemberLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [member, setMember] = useState<Member | null>(null)

  useEffect(() => {
    membersApi.getMe().then(setMember).catch(() => {})
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const levelProgress = member ? member.levelProgress * 100 : 0

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 flex-col bg-[#0f0f1a] border-r border-white/5">
        {/* Brand */}
        <div className="p-4 border-b border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
            <Zap size={16} className="text-brand-400" />
          </div>
          <div>
            <p className="font-bold text-sm text-gradient">GymSystem</p>
            <p className="text-xs text-white/30">Portal do Atleta</p>
          </div>
        </div>

        {/* Character card */}
        {member && (
          <div className="m-3 p-3 rounded-xl bg-gradient-to-br from-brand-600/15 to-purple-600/10 border border-brand-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2"
                style={{ backgroundColor: member.avatarColor + '30', borderColor: member.avatarColor + '80', color: member.avatarColor }}
              >
                {member.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{member.name}</p>
                <p className="text-xs" style={{ color: member.avatarColor }}>{member.title}</p>
              </div>
            </div>

            {/* Level & XP */}
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-white/50">Nível {member.level}</span>
              <span className="text-white/50">{member.xpForNextLevel} XP restantes</span>
            </div>
            <div className="xp-bar">
              <div className="xp-fill" style={{ width: `${levelProgress}%` }} />
            </div>

            {/* Stats row */}
            <div className="flex gap-3 mt-3 text-xs">
              <div className="flex-1 text-center">
                <p className="text-white/40">Sequência</p>
                <p className="font-bold text-orange-400">🔥 {member.currentStreak}d</p>
              </div>
              <div className="flex-1 text-center">
                <p className="text-white/40">Pontos</p>
                <p className="font-bold text-brand-400">{member.totalPoints.toLocaleString()}</p>
              </div>
              <div className="flex-1 text-center">
                <p className="text-white/40">Treinos</p>
                <p className="font-bold text-purple-400">{member.totalWorkouts}</p>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/5">
          <button onClick={handleLogout} className="nav-item w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex border-t border-white/5 bg-[#0f0f1a]">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center py-2 text-xs gap-1 transition-colors ${
                  isActive ? 'text-brand-400' : 'text-white/40'
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
