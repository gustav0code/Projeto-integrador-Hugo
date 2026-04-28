import { useEffect, useState } from 'react'
import { membersApi, plansApi, authApi } from '../../services/api'
import type { Member, Plan } from '../../types'
import { Search, Plus, Trash2, Edit2, ChevronDown, X, Check } from 'lucide-react'

const CLASSES = ['Guerreiro', 'Atleta', 'Mago', 'Arqueiro']
const COLORS = ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4']

function Badge({ status }: { status: string }) {
  const map: Record<string, string> = {
    true: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    false: 'bg-red-500/20 text-red-400 border-red-500/30',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${map[String(status)]}`}>
      {status ? 'Ativo' : 'Inativo'}
    </span>
  )
}

export default function AdminMembers() {
  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '', email: '', password: '', cpf: '', phone: '',
    birthDate: '', planId: '', weight: '', height: '',
    goal: '', class: 'Guerreiro', avatarColor: '#6366f1', isActive: true
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([membersApi.getAll(), plansApi.getAll()])
      .then(([m, p]) => { setMembers(m); setPlans(p) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  )

  function openAdd() {
    setEditId(null)
    setForm({ name: '', email: '', password: '', cpf: '', phone: '', birthDate: '', planId: plans[0]?.id || '', weight: '', height: '', goal: '', class: 'Guerreiro', avatarColor: '#6366f1', isActive: true })
    setError('')
    setShowForm(true)
  }

  function openEdit(m: Member) {
    setEditId(m.id)
    setForm({
      name: m.name, email: m.email, password: '', cpf: m.cpf, phone: m.phone,
      birthDate: m.birthDate?.split('T')[0] || '',
      planId: m.planId || '', weight: m.weight?.toString() || '',
      height: m.height?.toString() || '', goal: m.goal,
      class: m.class, avatarColor: m.avatarColor, isActive: m.isActive
    })
    setError('')
    setShowForm(true)
  }

  async function handleSave() {
    setError('')
    setSaving(true)
    try {
      if (editId) {
        const updated = await membersApi.update(editId, {
          name: form.name, phone: form.phone, goal: form.goal,
          weight: form.weight ? parseFloat(form.weight) : null,
          height: form.height ? parseFloat(form.height) : null,
          class: form.class, avatarColor: form.avatarColor,
          planId: form.planId || null, isActive: form.isActive
        })
        setMembers(prev => prev.map(m => m.id === editId ? updated : m))
      } else {
        await authApi.register({
          name: form.name, email: form.email, password: form.password,
          cpf: form.cpf, phone: form.phone,
          birthDate: form.birthDate,
          planId: form.planId || null,
          weight: form.weight ? parseFloat(form.weight) : null,
          height: form.height ? parseFloat(form.height) : null,
          goal: form.goal, class: form.class
        })
        const newList = await membersApi.getAll()
        setMembers(newList)
      }
      setShowForm(false)
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Desativar este membro?')) return
    await membersApi.delete(id)
    setMembers(prev => prev.map(m => m.id === id ? { ...m, isActive: false } : m))
  }

  const titleMap: Record<string, string> = {
    Novato: 'text-slate-400', Guerreiro: 'text-green-400', Veterano: 'text-blue-400',
    Elite: 'text-purple-400', Mestre: 'text-orange-400', Lenda: 'text-yellow-400'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Membros</h1>
          <p className="text-white/40 text-sm mt-1">{members.filter(m => m.isActive).length} ativos</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Novo membro
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input className="input w-full pl-9" placeholder="Buscar por nome ou email..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/40 text-xs">
                <th className="px-4 py-3 text-left font-medium">Membro</th>
                <th className="px-4 py-3 text-left font-medium">Nível</th>
                <th className="px-4 py-3 text-left font-medium">Plano</th>
                <th className="px-4 py-3 text-left font-medium">Treinos</th>
                <th className="px-4 py-3 text-left font-medium">Situação</th>
                <th className="px-4 py-3 text-right font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(m => (
                <tr key={m.id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border flex-shrink-0"
                        style={{ backgroundColor: m.avatarColor + '30', borderColor: m.avatarColor + '60', color: m.avatarColor }}>
                        {m.name[0]}
                      </div>
                      <div>
                        <p className="font-medium">{m.name}</p>
                        <p className="text-white/40 text-xs">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="font-semibold">Nv. {m.level}</span>
                      <span className={`ml-2 text-xs ${titleMap[m.title] || 'text-white/40'}`}>{m.title}</span>
                    </div>
                    <p className="text-xs text-white/30">{m.xp.toLocaleString()} XP</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-white/70">{m.planName}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-white/70">{m.totalWorkouts}</span>
                    {m.currentStreak > 0 && (
                      <span className="ml-2 text-orange-400 text-xs">🔥 {m.currentStreak}d</span>
                    )}
                  </td>
                  <td className="px-4 py-3"><Badge status={m.isActive} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(m)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(m.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-white/30">Nenhum membro encontrado</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h2 className="font-semibold">{editId ? 'Editar Membro' : 'Novo Membro'}</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-white/50 mb-1 block">Nome completo</label>
                  <input className="input w-full" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                {!editId && <>
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">Email</label>
                    <input type="email" className="input w-full" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">Senha</label>
                    <input type="password" className="input w-full" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-white/50 mb-1 block">CPF</label>
                    <input className="input w-full" value={form.cpf} onChange={e => setForm(p => ({ ...p, cpf: e.target.value }))} />
                  </div>
                </>}
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Telefone</label>
                  <input className="input w-full" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                </div>
                {!editId && <div>
                  <label className="text-xs text-white/50 mb-1 block">Data nascimento</label>
                  <input type="date" className="input w-full" value={form.birthDate} onChange={e => setForm(p => ({ ...p, birthDate: e.target.value }))} />
                </div>}
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Peso (kg)</label>
                  <input type="number" step="0.1" className="input w-full" value={form.weight} onChange={e => setForm(p => ({ ...p, weight: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Altura (m)</label>
                  <input type="number" step="0.01" className="input w-full" value={form.height} onChange={e => setForm(p => ({ ...p, height: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Plano</label>
                  <select className="input w-full" value={form.planId} onChange={e => setForm(p => ({ ...p, planId: e.target.value }))}>
                    <option value="">Sem plano</option>
                    {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Classe</label>
                  <select className="input w-full" value={form.class} onChange={e => setForm(p => ({ ...p, class: e.target.value }))}>
                    {CLASSES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-white/50 mb-1 block">Objetivo</label>
                  <input className="input w-full" placeholder="Ex: Ganhar massa, Emagrecer..."
                    value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-white/50 mb-2 block">Cor do avatar</label>
                  <div className="flex gap-2">
                    {COLORS.map(c => (
                      <button key={c} onClick={() => setForm(p => ({ ...p, avatarColor: c }))}
                        className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                        style={{ backgroundColor: c, borderColor: form.avatarColor === c ? 'white' : 'transparent' }} />
                    ))}
                  </div>
                </div>
                {editId && (
                  <div className="col-span-2 flex items-center gap-2">
                    <input type="checkbox" id="isActive" checked={form.isActive}
                      onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))} />
                    <label htmlFor="isActive" className="text-sm text-white/70">Membro ativo</label>
                  </div>
                )}
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check size={16} />}
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
