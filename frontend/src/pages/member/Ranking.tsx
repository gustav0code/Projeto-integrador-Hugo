import { useEffect, useState } from 'react'
import { rankingApi, membersApi } from '../../services/api'
import type { RankingEntry, Achievement, Member } from '../../types'
import { Trophy, Flame, Star, Crown, Zap } from 'lucide-react'

const TITLE_COLORS: Record<string, string> = {
  Novato: '#94a3b8', Guerreiro: '#22c55e', Veterano: '#3b82f6',
  Elite: '#a855f7', Mestre: '#f97316', Lenda: '#eab308'
}

const RARITY_STYLES: Record<string, string> = {
  Comum: 'border-slate-500/30 bg-slate-500/10',
  Raro: 'border-blue-500/30 bg-blue-500/10',
  Épico: 'border-purple-500/30 bg-purple-500/10',
  Lendário: 'border-yellow-500/30 bg-yellow-500/10',
}

function PodiumCard({ entry, pos }: { entry: RankingEntry; pos: number }) {
  const heights = ['h-36', 'h-28', 'h-24']
  const medals = ['🥇', '🥈', '🥉']
  const colors = ['#eab308', '#94a3b8', '#92400e']
  const titleColor = TITLE_COLORS[entry.title] || '#6366f1'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-2xl">{medals[pos]}</div>
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold border-2"
        style={{ backgroundColor: entry.avatarColor + '30', borderColor: entry.avatarColor, color: entry.avatarColor }}>
        {entry.name[0]}
      </div>
      <p className="text-xs font-semibold text-center leading-tight max-w-[80px] truncate">{entry.name}</p>
      <p className="text-xs" style={{ color: titleColor }}>{entry.title}</p>
      <div
        className={`${heights[pos]} w-20 rounded-t-xl flex flex-col items-center justify-end pb-3 border-t-2`}
        style={{ backgroundColor: colors[pos] + '20', borderTopColor: colors[pos] }}>
        <p className="text-xs font-bold" style={{ color: colors[pos] }}>
          {entry.totalPoints.toLocaleString()}
        </p>
        <p className="text-xs text-white/40">pts</p>
      </div>
    </div>
  )
}

function RankRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  const titleColor = TITLE_COLORS[entry.title] || '#6366f1'
  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${isMe ? 'bg-brand-600/15 border border-brand-500/30' : 'hover:bg-white/3'}`}>
      <span className="w-7 text-center text-sm font-bold text-white/40">
        {entry.position <= 3 ? ['🥇', '🥈', '🥉'][entry.position - 1] : `${entry.position}°`}
      </span>
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border flex-shrink-0"
        style={{ backgroundColor: entry.avatarColor + '30', borderColor: entry.avatarColor + '60', color: entry.avatarColor }}>
        {entry.name[0]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold truncate">{entry.name}</p>
          {isMe && <span className="text-xs text-brand-400 bg-brand-600/20 px-1.5 py-0.5 rounded">Você</span>}
        </div>
        <p className="text-xs" style={{ color: titleColor }}>Nv.{entry.level} {entry.title} · {entry.class}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-bold text-brand-400">{entry.totalPoints.toLocaleString()}</p>
        <p className="text-xs text-orange-400">🔥 {entry.currentStreak}d</p>
      </div>
    </div>
  )
}

export default function MemberRanking() {
  const [tab, setTab] = useState<'global' | 'weekly' | 'streak'>('global')
  const [ranking, setRanking] = useState<RankingEntry[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [myMember, setMyMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    membersApi.getMe().then(m => {
      setMyMember(m)
      return rankingApi.getAchievements(m.id)
    }).then(setAchievements).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const fn = tab === 'global' ? rankingApi.getGlobal : tab === 'weekly' ? rankingApi.getWeekly : rankingApi.getStreak
    fn().then(setRanking).finally(() => setLoading(false))
  }, [tab])

  const top3 = ranking.slice(0, 3)
  const rest = ranking.slice(3)

  const unlockedAchs = achievements.filter(a => a.unlocked)
  const lockedAchs = achievements.filter(a => !a.unlocked)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Crown size={24} className="text-yellow-400" />
          Ranking
        </h1>
        <p className="text-white/40 text-sm mt-1">Compete com outros atletas da academia</p>
      </div>

      {/* Tab selector */}
      <div className="flex gap-2">
        {[
          { key: 'global', label: 'Global', icon: Trophy },
          { key: 'weekly', label: 'Semanal', icon: Star },
          { key: 'streak', label: 'Sequência', icon: Flame },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key as typeof tab)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tab === key ? 'bg-brand-600/30 text-brand-400 border border-brand-500/30' : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}>
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Podium */}
          {top3.length >= 3 && (
            <div className="card p-6">
              <div className="flex items-end justify-center gap-4">
                {[top3[1], top3[0], top3[2]].map((entry, i) => (
                  <PodiumCard key={entry.memberId} entry={entry} pos={i === 0 ? 1 : i === 1 ? 0 : 2} />
                ))}
              </div>
            </div>
          )}

          {/* Rest of ranking */}
          {rest.length > 0 && (
            <div className="card p-3 space-y-1">
              {rest.map(entry => (
                <RankRow key={entry.memberId} entry={entry} isMe={myMember?.id === entry.memberId} />
              ))}
            </div>
          )}

          {/* My position if not in top */}
          {myMember && ranking.length > 0 && !ranking.slice(0, 10).some(r => r.memberId === myMember.id) && (
            <div className="border-t border-white/5 pt-3">
              <p className="text-xs text-white/30 mb-2 px-1">Sua posição:</p>
              {ranking.filter(r => r.memberId === myMember.id).map(entry => (
                <RankRow key={entry.memberId} entry={entry} isMe={true} />
              ))}
            </div>
          )}
        </>
      )}

      {/* Achievements */}
      <div>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Trophy size={18} className="text-yellow-400" />
          Conquistas
          <span className="text-sm text-white/40 font-normal">{unlockedAchs.length}/{achievements.length}</span>
        </h2>

        {unlockedAchs.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-white/30 mb-2">Desbloqueadas</p>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {unlockedAchs.map(a => (
                <div key={a.id} className={`card p-3 border ${RARITY_STYLES[a.rarity] || ''}`}>
                  <div className="text-2xl mb-2">{a.icon}</div>
                  <p className="text-sm font-semibold">{a.name}</p>
                  <p className="text-xs text-white/40 mt-0.5 line-clamp-2">{a.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-brand-400">+{a.xpReward} XP</span>
                    <span className={`text-xs badge-${a.rarity.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}`}>{a.rarity}</span>
                  </div>
                  {a.unlockedAt && (
                    <p className="text-xs text-white/20 mt-1">
                      {new Date(a.unlockedAt).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {lockedAchs.length > 0 && (
          <div>
            <p className="text-xs text-white/30 mb-2">Bloqueadas</p>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {lockedAchs.map(a => (
                <div key={a.id} className="card p-3 opacity-50 grayscale">
                  <div className="text-2xl mb-2 filter blur-sm">{a.icon}</div>
                  <p className="text-sm font-semibold text-white/60">{a.name}</p>
                  <p className="text-xs text-white/30 mt-0.5 line-clamp-2">{a.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-white/30">+{a.xpReward} XP</span>
                    <span className="text-xs text-white/30">{a.rarity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
