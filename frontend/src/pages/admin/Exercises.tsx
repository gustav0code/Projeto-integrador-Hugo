import { useEffect, useState } from 'react'
import { exercisesApi } from '../../services/api'
import type { Exercise } from '../../types'
import { Plus, Trash2, Search, X, Dumbbell } from 'lucide-react'

const DIFFICULTIES = ['Iniciante', 'Intermediário', 'Avançado']
const MUSCLE_GROUPS = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Bíceps', 'Tríceps', 'Core', 'Cardio']
const EQUIPMENTS = ['Barra', 'Halteres', 'Máquina', 'Corda', 'Peso corporal']

const DIFF_COLORS: Record<string, string> = {
  Iniciante: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  Intermediário: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  Avançado: 'text-red-400 bg-red-500/10 border-red-500/20',
}

const MUSCLE_COLORS: Record<string, string> = {
  Peito: '#ef4444', Costas: '#3b82f6', Pernas: '#f59e0b', Ombros: '#8b5cf6',
  Bíceps: '#10b981', Tríceps: '#6366f1', Core: '#ec4899', Cardio: '#06b6d4'
}

export default function AdminExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [search, setSearch] = useState('')
  const [muscleFilter, setMuscleFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', muscleGroup: 'Peito', description: '', equipment: 'Halteres', difficulty: 'Iniciante' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    exercisesApi.getAll().then(setExercises).finally(() => setLoading(false))
  }, [])

  const filtered = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase())
    const matchMuscle = muscleFilter === 'all' || e.muscleGroup === muscleFilter
    return matchSearch && matchMuscle
  })

  const grouped = filtered.reduce((acc, e) => {
    if (!acc[e.muscleGroup]) acc[e.muscleGroup] = []
    acc[e.muscleGroup].push(e)
    return acc
  }, {} as Record<string, Exercise[]>)

  async function handleCreate() {
    setSaving(true)
    try {
      const created = await exercisesApi.create(form)
      setExercises(prev => [...prev, created])
      setShowForm(false)
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover exercício?')) return
    await exercisesApi.delete(id)
    setExercises(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exercícios</h1>
          <p className="text-white/40 text-sm mt-1">{exercises.length} exercícios cadastrados</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Novo exercício
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input w-full pl-9" placeholder="Buscar exercício..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setMuscleFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${muscleFilter === 'all' ? 'bg-brand-600/30 text-brand-400 border border-brand-500/30' : 'text-white/40 hover:text-white hover:bg-white/5'}`}>
            Todos
          </button>
          {MUSCLE_GROUPS.map(mg => (
            <button key={mg} onClick={() => setMuscleFilter(mg)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${muscleFilter === mg ? 'text-white border' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
              style={muscleFilter === mg ? { backgroundColor: MUSCLE_COLORS[mg] + '20', borderColor: MUSCLE_COLORS[mg] + '40', color: MUSCLE_COLORS[mg] } : {}}>
              {mg}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([group, exs]) => (
            <div key={group}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: MUSCLE_COLORS[group] || '#6366f1' }} />
                <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">{group}</h2>
                <span className="text-xs text-white/30">({exs.length})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {exs.map(e => (
                  <div key={e.id} className="card p-4 flex items-start gap-3 group">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: (MUSCLE_COLORS[e.muscleGroup] || '#6366f1') + '20' }}>
                      <Dumbbell size={14} style={{ color: MUSCLE_COLORS[e.muscleGroup] || '#6366f1' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{e.name}</p>
                      <p className="text-xs text-white/40 mt-0.5">{e.equipment}</p>
                      {e.description && <p className="text-xs text-white/30 mt-1 line-clamp-2">{e.description}</p>}
                      <span className={`inline-block mt-2 text-xs px-1.5 py-0.5 rounded border ${DIFF_COLORS[e.difficulty] || ''}`}>
                        {e.difficulty}
                      </span>
                    </div>
                    <button onClick={() => handleDelete(e.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-white/30 py-12">Nenhum exercício encontrado</p>
          )}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="card w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Novo Exercício</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Nome</label>
                <input className="input w-full" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Grupo muscular</label>
                  <select className="input w-full" value={form.muscleGroup} onChange={e => setForm(p => ({ ...p, muscleGroup: e.target.value }))}>
                    {MUSCLE_GROUPS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Equipamento</label>
                  <select className="input w-full" value={form.equipment} onChange={e => setForm(p => ({ ...p, equipment: e.target.value }))}>
                    {EQUIPMENTS.map(eq => <option key={eq}>{eq}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Dificuldade</label>
                <select className="input w-full" value={form.difficulty} onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Descrição</label>
                <textarea className="input w-full" rows={3} value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
                <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1">
                  {saving ? '...' : 'Criar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
