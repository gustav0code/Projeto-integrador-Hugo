import { useEffect, useState } from 'react'
import { membersApi, workoutsApi } from '../../services/api'
import type { Member, MemberStats } from '../../types'
import { Flame, Zap, Trophy, Dumbbell, TrendingUp, Star, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const TITLE_COLORS: Record<string, string> = {
  Novato: '#94a3b8', Guerreiro: '#22c55e', Veterano: '#3b82f6',
  Elite: '#a855f7', Mestre: '#f97316', Lenda: '#eab308'
}

const CLASS_ICONS: Record<string, string> = {
  Guerreiro: '⚔️', Atleta: '🏃', Mago: '🧙', Arqueiro: '🏹'
}

function XPBar({ progress, level }: { progress: number; level: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs text-white/50">
        <span>Nível {level}</span>
        <span>Nível {level + 1}</span>
      </div>
      <div className="xp-bar h-3">
        <div
          className="xp-fill h-full"
          style={{ width: `${Math.min(progress * 100, 100)}%` }}
        />
      </div>
    </div>
  )
}

export default function MemberHome() {
  const [member, setMember] = useState<Member | null>(null)
  const [stats, setStats] = useState<MemberStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([membersApi.getMe(), workoutsApi.getMyStats()])
      .then(([m, s]) => { setMember(m); setStats(s) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!member || !stats) return null

  const titleColor = TITLE_COLORS[member.title] || '#6366f1'

  return (
    <div className="space-y-6">
      {/* Hero card */}
      <div className="relative overflow-hidden rounded-2xl p-6 border border-brand-500/20"
        style={{
          background: `linear-gradient(135deg, ${member.avatarColor}15 0%, #0f0f1a 60%)`,
          boxShadow: `0 0 40px ${member.avatarColor}15`
        }}>
        {/* Decorative */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-10"
          style={{ background: member.avatarColor }} />

        <div className="relative flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl border-2"
                style={{
                  backgroundColor: member.avatarColor + '20',
                  borderColor: member.avatarColor + '60',
                  boxShadow: `0 0 20px ${member.avatarColor}30`
                }}>
                {CLASS_ICONS[member.class] || '💪'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border"
                style={{ backgroundColor: titleColor + '20', borderColor: titleColor + '60', color: titleColor }}>
                {member.level}
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{member.name}</h1>
              <span className="text-sm px-2 py-0.5 rounded-full border text-xs font-medium"
                style={{ backgroundColor: titleColor + '15', borderColor: titleColor + '30', color: titleColor }}>
                {member.title}
              </span>
            </div>
            <p className="text-white/40 text-sm mb-3">{member.class} · {member.planName}</p>

            <XPBar progress={member.levelProgress} level={member.level} />
            <p className="text-xs text-white/40 mt-1 text-right">{member.xpForNextLevel} XP para o próximo nível</p>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 md:grid-cols-1 gap-3 md:text-right">
            <div>
              <p className="text-2xl font-bold text-orange-400">🔥 {member.currentStreak}</p>
              <p className="text-xs text-white/40">Dias seguidos</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-brand-400">{member.xp.toLocaleString()}</p>
              <p className="text-xs text-white/40">XP total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-400">{member.totalWorkouts}</p>
              <p className="text-xs text-white/40">Treinos</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Volume total', value: `${(stats.totalVolume / 1000).toFixed(1)}t`, icon: TrendingUp, color: '#10b981' },
          { label: 'Maior sequência', value: `${stats.maxStreak}d`, icon: Flame, color: '#f97316' },
          { label: 'Conquistas', value: `${stats.achievementsUnlocked}/${stats.totalAchievements}`, icon: Trophy, color: '#f59e0b' },
          { label: 'Pontos', value: member.totalPoints.toLocaleString(), icon: Star, color: '#8b5cf6' },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon size={16} style={{ color: s.color }} />
              <span className="text-xs text-white/40">{s.label}</span>
            </div>
            <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/member/workout"
          className="card-glow p-5 flex items-center gap-4 hover:border-brand-500/40 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center">
            <Dumbbell size={22} className="text-brand-400" />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Iniciar Treino</p>
            <p className="text-sm text-white/40">Registre seu treino e ganhe XP</p>
          </div>
          <ChevronRight size={18} className="text-white/20 group-hover:text-brand-400 transition-colors" />
        </Link>

        <Link to="/member/ranking"
          className="card p-5 flex items-center gap-4 hover:bg-white/3 transition-all group">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
            <Trophy size={22} className="text-yellow-400" />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Ranking</p>
            <p className="text-sm text-white/40">Veja sua posição entre os atletas</p>
          </div>
          <ChevronRight size={18} className="text-white/20 group-hover:text-yellow-400 transition-colors" />
        </Link>
      </div>

      {/* Recent sessions */}
      {stats.recentSessions.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <h2 className="font-semibold">Treinos Recentes</h2>
            <Link to="/member/history" className="text-xs text-brand-400 hover:text-brand-300">Ver todos</Link>
          </div>
          <div className="divide-y divide-white/5">
            {stats.recentSessions.slice(0, 4).map(s => (
              <div key={s.id} className="flex items-center gap-4 px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-brand-600/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <Dumbbell size={15} className="text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{s.workoutName || 'Treino livre'}</p>
                  <p className="text-xs text-white/40">
                    {new Date(s.date).toLocaleDateString('pt-BR')} · {s.durationMinutes}min · {s.totalVolume.toLocaleString()}kg
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-brand-400">+{s.xpEarned} XP</p>
                  {s.personalRecords > 0 && (
                    <p className="text-xs text-yellow-400">🏆 {s.personalRecords} PR</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
