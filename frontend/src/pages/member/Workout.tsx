import { useEffect, useState } from 'react'
import { exercisesApi, workoutsApi } from '../../services/api'
import type { Exercise, WorkoutPlan } from '../../types'
import { Plus, Play, Check, X, Dumbbell, Timer, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface ActiveSet { reps: number; weight: number; completed: boolean }
interface ActiveExercise { exercise: Exercise; sets: ActiveSet[] }

const MUSCLE_COLORS: Record<string, string> = {
  Peito: '#ef4444', Costas: '#3b82f6', Pernas: '#f59e0b', Ombros: '#8b5cf6',
  Bíceps: '#10b981', Tríceps: '#6366f1', Core: '#ec4899', Cardio: '#06b6d4'
}

export default function MemberWorkout() {
  const navigate = useNavigate()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [activeExercises, setActiveExercises] = useState<ActiveExercise[]>([])
  const [workoutName, setWorkoutName] = useState('')
  const [duration, setDuration] = useState(60)
  const [notes, setNotes] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [search, setSearch] = useState('')
  const [muscleFilter, setMuscleFilter] = useState('all')
  const [showExercisePicker, setShowExercisePicker] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ xpEarned: number; pointsEarned: number; prs: number } | null>(null)
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([exercisesApi.getAll(), workoutsApi.getPlans()])
      .then(([e, p]) => { setExercises(e); setPlans(p) })
  }, [])

  useEffect(() => {
    if (!isActive) return
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime!.getTime()) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [isActive, startTime])

  function startWorkout() {
    setIsActive(true)
    setStartTime(new Date())
    setElapsed(0)
  }

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0')
    const s = (sec % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  function loadPlan(plan: WorkoutPlan) {
    setWorkoutName(plan.name)
    const newExercises: ActiveExercise[] = plan.exercises.map(pe => {
      const ex = exercises.find(e => e.id === pe.exerciseId)!
      return {
        exercise: ex,
        sets: Array.from({ length: pe.sets }, () => ({
          reps: pe.reps, weight: pe.suggestedWeight || 0, completed: false
        }))
      }
    })
    setActiveExercises(newExercises)
    if (!isActive) startWorkout()
  }

  function addExercise(ex: Exercise) {
    setActiveExercises(prev => [...prev, {
      exercise: ex,
      sets: [{ reps: 12, weight: 0, completed: false }]
    }])
    setShowExercisePicker(false)
    if (!isActive) startWorkout()
  }

  function addSet(exIdx: number) {
    setActiveExercises(prev => prev.map((ae, i) => i === exIdx
      ? { ...ae, sets: [...ae.sets, { reps: ae.sets.at(-1)?.reps || 12, weight: ae.sets.at(-1)?.weight || 0, completed: false }] }
      : ae
    ))
  }

  function removeSet(exIdx: number, setIdx: number) {
    setActiveExercises(prev => prev.map((ae, i) => i === exIdx
      ? { ...ae, sets: ae.sets.filter((_, si) => si !== setIdx) }
      : ae
    ))
  }

  function updateSet(exIdx: number, setIdx: number, field: 'reps' | 'weight', value: number) {
    setActiveExercises(prev => prev.map((ae, i) => i === exIdx
      ? { ...ae, sets: ae.sets.map((s, si) => si === setIdx ? { ...s, [field]: value } : s) }
      : ae
    ))
  }

  function toggleSet(exIdx: number, setIdx: number) {
    setActiveExercises(prev => prev.map((ae, i) => i === exIdx
      ? { ...ae, sets: ae.sets.map((s, si) => si === setIdx ? { ...s, completed: !s.completed } : s) }
      : ae
    ))
  }

  function removeExercise(exIdx: number) {
    setActiveExercises(prev => prev.filter((_, i) => i !== exIdx))
  }

  async function finishWorkout() {
    if (activeExercises.length === 0) return
    setSaving(true)

    const logs = activeExercises
      .filter(ae => ae.sets.some(s => s.completed))
      .map(ae => ({
        exerciseId: ae.exercise.id,
        sets: ae.sets.map((s, i) => ({ setNumber: i + 1, reps: s.reps, weight: s.weight, completed: s.completed }))
      }))

    try {
      const resp = await workoutsApi.logSession({
        workoutPlanId: null,
        workoutName: workoutName || 'Treino livre',
        durationMinutes: Math.ceil(elapsed / 60) || duration,
        notes,
        logs
      })
      setResult({ xpEarned: resp.xpEarned, pointsEarned: resp.pointsEarned, prs: resp.personalRecords })
      setIsActive(false)
    } finally { setSaving(false) }
  }

  const filteredExercises = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase())
    const matchMuscle = muscleFilter === 'all' || e.muscleGroup === muscleFilter
    return matchSearch && matchMuscle
  })

  const muscleGroups = [...new Set(exercises.map(e => e.muscleGroup))]
  const completedSets = activeExercises.reduce((s, ae) => s + ae.sets.filter(s => s.completed).length, 0)
  const totalSets = activeExercises.reduce((s, ae) => s + ae.sets.length, 0)

  // Result screen
  if (result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="text-6xl animate-bounce">🏆</div>
        <div>
          <h1 className="text-3xl font-bold text-gradient">Treino Concluído!</h1>
          <p className="text-white/40 mt-2">Excelente trabalho!</p>
        </div>
        <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-brand-400">+{result.xpEarned}</p>
            <p className="text-xs text-white/40">XP ganho</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-purple-400">+{result.pointsEarned}</p>
            <p className="text-xs text-white/40">Pontos</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-yellow-400">{result.prs}</p>
            <p className="text-xs text-white/40">PRs</p>
          </div>
        </div>
        <button onClick={() => navigate('/member')} className="btn-primary px-8 py-3">
          Ver meu progresso
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Treino</h1>
          {isActive && (
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 font-mono text-sm">{formatTime(elapsed)}</span>
              <span className="text-white/40 text-sm">· {completedSets}/{totalSets} séries</span>
            </div>
          )}
        </div>
        {isActive && activeExercises.length > 0 && (
          <button onClick={finishWorkout} disabled={saving}
            className="btn-primary flex items-center gap-2">
            {saving ? '...' : <><Check size={16} /> Finalizar</>}
          </button>
        )}
      </div>

      {/* Workout name */}
      <input className="input w-full text-base font-medium" placeholder="Nome do treino (ex: Treino A — Peito)"
        value={workoutName} onChange={e => setWorkoutName(e.target.value)} />

      {/* Load a plan */}
      {!isActive && plans.length > 0 && (
        <div>
          <p className="text-xs text-white/40 mb-2">Carregar plano de treino:</p>
          <div className="flex gap-2 flex-wrap">
            {plans.slice(0, 4).map(p => (
              <button key={p.id} onClick={() => loadPlan(p)}
                className="btn-secondary text-sm py-1.5 flex items-center gap-1.5">
                <Dumbbell size={13} />
                {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active exercises */}
      {activeExercises.length > 0 && (
        <div className="space-y-3">
          {activeExercises.map((ae, exIdx) => {
            const color = MUSCLE_COLORS[ae.exercise.muscleGroup] || '#6366f1'
            const isExpanded = expandedExercise === exIdx
            const completedCount = ae.sets.filter(s => s.completed).length
            return (
              <div key={exIdx} className="card overflow-hidden border-l-2" style={{ borderLeftColor: color }}>
                <div className="flex items-center gap-3 p-4 cursor-pointer"
                  onClick={() => setExpandedExercise(isExpanded ? null : exIdx)}>
                  <div className="flex-1">
                    <p className="font-medium">{ae.exercise.name}</p>
                    <p className="text-xs text-white/40">{ae.exercise.muscleGroup} · {completedCount}/{ae.sets.length} séries</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {completedCount === ae.sets.length && <span className="text-xs text-emerald-400">✓ Completo</span>}
                    <button onClick={(e) => { e.stopPropagation(); removeExercise(exIdx) }}
                      className="p-1 text-white/20 hover:text-red-400 transition-colors">
                      <X size={14} />
                    </button>
                    {isExpanded ? <ChevronUp size={16} className="text-white/30" /> : <ChevronDown size={16} className="text-white/30" />}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 space-y-2">
                    {/* Header */}
                    <div className="grid grid-cols-[40px_1fr_1fr_40px_32px] gap-2 text-xs text-white/30 px-1">
                      <span>Série</span><span>Peso (kg)</span><span>Reps</span><span></span><span></span>
                    </div>
                    {ae.sets.map((set, setIdx) => (
                      <div key={setIdx} className="grid grid-cols-[40px_1fr_1fr_40px_32px] gap-2 items-center">
                        <span className="text-sm text-white/50 text-center font-mono">{setIdx + 1}</span>
                        <input type="number" step="2.5" min="0"
                          className={`input text-sm py-1.5 text-center ${set.completed ? 'border-emerald-500/30' : ''}`}
                          value={set.weight}
                          onChange={e => updateSet(exIdx, setIdx, 'weight', parseFloat(e.target.value) || 0)} />
                        <input type="number" min="1"
                          className={`input text-sm py-1.5 text-center ${set.completed ? 'border-emerald-500/30' : ''}`}
                          value={set.reps}
                          onChange={e => updateSet(exIdx, setIdx, 'reps', parseInt(e.target.value) || 0)} />
                        <button onClick={() => toggleSet(exIdx, setIdx)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${set.completed ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'border-white/10 text-white/20 hover:border-white/30'}`}>
                          <Check size={13} />
                        </button>
                        <button onClick={() => removeSet(exIdx, setIdx)}
                          className="w-7 h-7 flex items-center justify-center text-white/20 hover:text-red-400 transition-colors">
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => addSet(exIdx)}
                      className="w-full py-1.5 border border-dashed border-white/10 hover:border-white/20 rounded-lg text-xs text-white/30 hover:text-white/50 transition-colors">
                      + Adicionar série
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Add exercise button */}
      <button onClick={() => setShowExercisePicker(true)}
        className="w-full py-3 border border-dashed border-brand-500/30 hover:border-brand-500/60 rounded-xl text-brand-400/70 hover:text-brand-400 flex items-center justify-center gap-2 transition-all">
        <Plus size={18} /> Adicionar exercício
      </button>

      {activeExercises.length === 0 && !isActive && (
        <div className="text-center py-12 text-white/20">
          <Dumbbell size={40} className="mx-auto mb-3 opacity-30" />
          <p>Carregue um plano ou adicione exercícios para começar</p>
        </div>
      )}

      {/* Notes */}
      {activeExercises.length > 0 && (
        <div>
          <label className="text-xs text-white/40 mb-1 block">Anotações do treino</label>
          <textarea className="input w-full" rows={2} placeholder="Como foi o treino?"
            value={notes} onChange={e => setNotes(e.target.value)} />
        </div>
      )}

      {/* Start button if no active */}
      {!isActive && activeExercises.length > 0 && (
        <button onClick={startWorkout}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-lg">
          <Play size={20} /> Iniciar cronômetro
        </button>
      )}

      {/* Exercise picker modal */}
      {showExercisePicker && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#0a0a0f] md:items-center md:justify-center md:bg-black/60 p-0 md:p-4">
          <div className="md:rounded-xl md:max-w-lg w-full md:max-h-[85vh] bg-[#0f0f1a] border border-white/5 flex flex-col h-full md:h-auto">
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h2 className="font-semibold">Escolher Exercício</h2>
              <button onClick={() => setShowExercisePicker(false)} className="text-white/40 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-3 border-b border-white/5">
              <input className="input w-full mb-2" placeholder="Buscar..." value={search}
                onChange={e => setSearch(e.target.value)} />
              <div className="flex gap-1.5 flex-wrap">
                <button onClick={() => setMuscleFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${muscleFilter === 'all' ? 'bg-brand-600/30 text-brand-400' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
                  Todos
                </button>
                {muscleGroups.map(mg => (
                  <button key={mg} onClick={() => setMuscleFilter(mg)}
                    className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${muscleFilter === mg ? 'text-white' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    style={muscleFilter === mg ? { backgroundColor: (MUSCLE_COLORS[mg] || '#6366f1') + '20', color: MUSCLE_COLORS[mg] } : {}}>
                    {mg}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filteredExercises.map(e => (
                <button key={e.id} onClick={() => addExercise(e)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-left transition-colors">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: (MUSCLE_COLORS[e.muscleGroup] || '#6366f1') + '20' }}>
                    <Dumbbell size={14} style={{ color: MUSCLE_COLORS[e.muscleGroup] || '#6366f1' }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{e.name}</p>
                    <p className="text-xs text-white/40">{e.muscleGroup} · {e.equipment}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
