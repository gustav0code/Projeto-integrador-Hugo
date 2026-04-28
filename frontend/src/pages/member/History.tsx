import { useEffect, useState } from 'react'
import { workoutsApi } from '../../services/api'
import type { WorkoutSession } from '../../types'
import { Dumbbell, Clock, TrendingUp, Trophy, ChevronDown, ChevronUp } from 'lucide-react'

const MUSCLE_COLORS: Record<string, string> = {
  Peito: '#ef4444', Costas: '#3b82f6', Pernas: '#f59e0b', Ombros: '#8b5cf6',
  Bíceps: '#10b981', Tríceps: '#6366f1', Core: '#ec4899', Cardio: '#06b6d4'
}

function SessionCard({ session }: { session: WorkoutSession }) {
  const [expanded, setExpanded] = useState(false)
  const muscleGroups = [...new Set(session.logs.map(l => l.muscleGroup).filter(Boolean))]

  return (
    <div className="card overflow-hidden">
      <div className="p-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
              <Dumbbell size={16} className="text-brand-400" />
            </div>
            <div>
              <p className="font-semibold">{session.workoutName || 'Treino livre'}</p>
              <p className="text-xs text-white/40 mt-0.5">
                {new Date(session.date).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold text-brand-400">+{session.xpEarned} XP</p>
              {session.personalRecords > 0 && (
                <p className="text-xs text-yellow-400">🏆 {session.personalRecords} PR</p>
              )}
            </div>
            {expanded ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex items-center gap-4 mt-3 text-xs text-white/50">
          <span className="flex items-center gap-1"><Clock size={12} /> {session.durationMinutes}min</span>
          <span className="flex items-center gap-1"><TrendingUp size={12} /> {session.totalVolume.toLocaleString()}kg vol.</span>
          <span>{session.logs.length} exercícios</span>
        </div>

        {/* Muscle groups pills */}
        {muscleGroups.length > 0 && (
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {muscleGroups.map(mg => (
              <span key={mg} className="text-xs px-2 py-0.5 rounded-full border"
                style={{
                  backgroundColor: (MUSCLE_COLORS[mg] || '#6366f1') + '15',
                  borderColor: (MUSCLE_COLORS[mg] || '#6366f1') + '30',
                  color: MUSCLE_COLORS[mg] || '#6366f1'
                }}>
                {mg}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Expanded logs */}
      {expanded && (
        <div className="border-t border-white/5 px-4 pb-4 pt-3 space-y-4">
          {session.logs.map((log, i) => (
            <div key={i}>
              <p className="text-sm font-medium mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full inline-block"
                  style={{ backgroundColor: MUSCLE_COLORS[log.muscleGroup] || '#6366f1' }} />
                {log.exerciseName}
              </p>
              <div className="space-y-1">
                {log.sets.map((set, si) => (
                  <div key={si} className={`flex items-center gap-3 text-xs px-3 py-1.5 rounded-lg ${set.isPersonalRecord ? 'bg-yellow-500/10 border border-yellow-500/20' : 'bg-white/3'}`}>
                    <span className="text-white/30 w-4 font-mono">{set.setNumber}</span>
                    <span className="font-semibold">{set.weight}kg</span>
                    <span className="text-white/50">×</span>
                    <span className="font-semibold">{set.reps} reps</span>
                    {set.isPersonalRecord && <span className="ml-auto text-yellow-400">🏆 PR</span>}
                    {!set.completed && <span className="ml-auto text-white/30">pulado</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {session.notes && (
            <div className="mt-3 pt-3 border-t border-white/5">
              <p className="text-xs text-white/30">📝 {session.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function MemberHistory() {
  const [sessions, setSessions] = useState<WorkoutSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    workoutsApi.getMySessions(50).then(setSessions).finally(() => setLoading(false))
  }, [])

  const totalVolume = sessions.reduce((s, se) => s + se.totalVolume, 0)
  const totalXP = sessions.reduce((s, se) => s + se.xpEarned, 0)
  const totalPRs = sessions.reduce((s, se) => s + se.personalRecords, 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Histórico</h1>
        <p className="text-white/40 text-sm mt-1">{sessions.length} treinos registrados</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card p-4 text-center">
          <p className="text-xl font-bold text-brand-400">{(totalVolume / 1000).toFixed(1)}t</p>
          <p className="text-xs text-white/40 mt-1">Volume total</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xl font-bold text-purple-400">{totalXP.toLocaleString()}</p>
          <p className="text-xs text-white/40 mt-1">XP ganho</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-xl font-bold text-yellow-400">{totalPRs}</p>
          <p className="text-xs text-white/40 mt-1">Recordes</p>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-16 text-white/20">
          <Dumbbell size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">Nenhum treino ainda</p>
          <p className="text-sm mt-1">Comece treinando para ver seu histórico aqui!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => <SessionCard key={s.id} session={s} />)}
        </div>
      )}
    </div>
  )
}
