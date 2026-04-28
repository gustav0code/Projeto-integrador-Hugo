import { useEffect, useState } from 'react'
import { plansApi } from '../../services/api'
import type { Plan } from '../../types'
import { Plus, Edit2, Trash2, X, Check, Zap, Users } from 'lucide-react'

const COLORS = ['#64748b', '#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899']

export default function AdminPlans() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '', description: '', price: '',
    durationDays: '30', features: [''], color: '#6366f1', xpBonus: '0'
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    plansApi.getAll().then(setPlans).finally(() => setLoading(false))
  }, [])

  function openAdd() {
    setEditId(null)
    setForm({ name: '', description: '', price: '', durationDays: '30', features: [''], color: '#6366f1', xpBonus: '0' })
    setShowForm(true)
  }

  function openEdit(p: Plan) {
    setEditId(p.id)
    setForm({
      name: p.name, description: p.description, price: p.price.toString(),
      durationDays: p.durationDays.toString(), features: p.features.length ? p.features : [''],
      color: p.color, xpBonus: p.xpBonus.toString()
    })
    setShowForm(true)
  }

  async function handleSave() {
    setSaving(true)
    const data = {
      name: form.name, description: form.description,
      price: parseFloat(form.price), durationDays: parseInt(form.durationDays),
      features: form.features.filter(f => f.trim()),
      color: form.color, xpBonus: parseInt(form.xpBonus)
    }
    try {
      if (editId) {
        const updated = await plansApi.update(editId, data)
        setPlans(prev => prev.map(p => p.id === editId ? { ...updated, activeMembers: p.activeMembers } : p))
      } else {
        const created = await plansApi.create(data)
        setPlans(prev => [...prev, { ...created, activeMembers: 0 }])
      }
      setShowForm(false)
    } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Excluir plano?')) return
    await plansApi.delete(id)
    setPlans(prev => prev.filter(p => p.id !== id))
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Planos</h1>
          <p className="text-white/40 text-sm mt-1">{plans.length} planos cadastrados</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Novo plano
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {plans.map(p => (
          <div key={p.id} className="card p-5 flex flex-col gap-3 border-t-2" style={{ borderTopColor: p.color }}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg">{p.name}</h3>
                <p className="text-white/50 text-sm">{p.description}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(p)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(p.id)}
                  className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold" style={{ color: p.color }}>
                R$ {p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-white/40 text-sm">/mês</span>
            </div>

            {p.xpBonus > 0 && (
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: p.color }}>
                <Zap size={12} />
                +{p.xpBonus}% XP nos treinos
              </div>
            )}

            <ul className="space-y-1.5">
              {p.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-white/70">
                  <Check size={14} style={{ color: p.color }} />
                  {f}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1.5 text-xs text-white/40 mt-auto pt-2 border-t border-white/5">
              <Users size={12} />
              {p.activeMembers} membros ativos
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h2 className="font-semibold">{editId ? 'Editar Plano' : 'Novo Plano'}</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40"><X size={18} /></button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Nome do plano</label>
                <input className="input w-full" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Descrição</label>
                <input className="input w-full" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Preço (R$)</label>
                  <input type="number" step="0.01" className="input w-full" value={form.price}
                    onChange={e => setForm(p => ({ ...p, price: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Duração (dias)</label>
                  <input type="number" className="input w-full" value={form.durationDays}
                    onChange={e => setForm(p => ({ ...p, durationDays: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Bônus de XP (%)</label>
                <input type="number" className="input w-full" value={form.xpBonus}
                  onChange={e => setForm(p => ({ ...p, xpBonus: e.target.value }))} />
              </div>

              <div>
                <label className="text-xs text-white/50 mb-2 block">Cor</label>
                <div className="flex gap-2">
                  {COLORS.map(c => (
                    <button key={c} onClick={() => setForm(p => ({ ...p, color: c }))}
                      className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                      style={{ backgroundColor: c, borderColor: form.color === c ? 'white' : 'transparent' }} />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-white/50">Benefícios</label>
                  <button onClick={() => setForm(p => ({ ...p, features: [...p.features, ''] }))}
                    className="text-xs text-brand-400 hover:text-brand-300">+ Adicionar</button>
                </div>
                <div className="space-y-2">
                  {form.features.map((f, i) => (
                    <div key={i} className="flex gap-2">
                      <input className="input flex-1 text-sm" placeholder={`Benefício ${i + 1}`}
                        value={f} onChange={e => setForm(p => ({ ...p, features: p.features.map((ff, ii) => ii === i ? e.target.value : ff) }))} />
                      {form.features.length > 1 && (
                        <button onClick={() => setForm(p => ({ ...p, features: p.features.filter((_, ii) => ii !== i) }))}
                          className="text-white/30 hover:text-red-400 px-2">×</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                  {saving ? '...' : 'Salvar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
