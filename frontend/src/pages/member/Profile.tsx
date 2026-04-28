import { useEffect, useState } from 'react'
import { membersApi, plansApi } from '../../services/api'
import type { Member, Plan } from '../../types'
import { Save, Edit2, X, Target, Activity, Zap } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const TITLE_COLORS: Record<string, string> = {
  Novato: '#94a3b8', Guerreiro: '#22c55e', Veterano: '#3b82f6',
  Elite: '#a855f7', Mestre: '#f97316', Lenda: '#eab308'
}

const CLASS_ICONS: Record<string, string> = {
  Guerreiro: '⚔️', Atleta: '🏃', Mago: '🧙', Arqueiro: '🏹'
}

const CLASSES = ['Guerreiro', 'Atleta', 'Mago', 'Arqueiro']
const COLORS = ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4']

export default function MemberProfile() {
  const { user } = useAuth()
  const [member, setMember] = useState<Member | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', phone: '', goal: '', weight: '', height: '', class: '', avatarColor: ''
  })
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    Promise.all([membersApi.getMe(), plansApi.getAll()])
      .then(([m, p]) => {
        setMember(m)
        setPlans(p)
        setForm({
          name: m.name, phone: m.phone, goal: m.goal,
          weight: m.weight?.toString() || '',
          height: m.height?.toString() || '',
          class: m.class, avatarColor: m.avatarColor
        })
      })
  }, [])

  async function handleSave() {
    if (!member) return
    setSaving(true)
    try {
      const updated = await membersApi.update(member.id, {
        name: form.name, phone: form.phone, goal: form.goal,
        weight: form.weight ? parseFloat(form.weight) : null,
        height: form.height ? parseFloat(form.height) : null,
        class: form.class, avatarColor: form.avatarColor,
        planId: member.planId, isActive: member.isActive
      })
      setMember(updated)
      setEditing(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } finally { setSaving(false) }
  }

  if (!member) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const titleColor = TITLE_COLORS[member.title] || '#6366f1'
  const bmi = member.weight && member.height
    ? (member.weight / (member.height * member.height)).toFixed(1)
    : null

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Perfil</h1>
        {!editing ? (
          <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2">
            <Edit2 size={14} /> Editar
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="btn-secondary py-1.5 px-3">
              <X size={14} />
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 py-1.5">
              <Save size={14} /> {saving ? '...' : 'Salvar'}
            </button>
          </div>
        )}
      </div>

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-4 py-2 text-emerald-400 text-sm">
          ✓ Perfil atualizado com sucesso!
        </div>
      )}

      {/* Character card */}
      <div className="relative overflow-hidden rounded-2xl p-6 border border-white/10"
        style={{ background: `linear-gradient(135deg, ${member.avatarColor}15 0%, #0f0f1a 70%)` }}>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl border-2"
              style={{ backgroundColor: member.avatarColor + '20', borderColor: member.avatarColor + '60' }}>
              {CLASS_ICONS[editing ? form.class : member.class] || '💪'}
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border"
              style={{ backgroundColor: titleColor + '20', borderColor: titleColor + '40', color: titleColor }}>
              {member.level}
            </div>
          </div>

          <div className="flex-1">
            {editing ? (
              <input className="input text-lg font-bold mb-1 w-full" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            ) : (
              <h2 className="text-xl font-bold">{member.name}</h2>
            )}
            <p className="text-sm" style={{ color: titleColor }}>{member.title}</p>
            <p className="text-xs text-white/40 mt-0.5">{user?.email}</p>
          </div>
        </div>

        {/* RPG stats */}
        <div className="grid grid-cols-4 gap-3 mt-5">
          {[
            { label: 'XP Total', value: member.xp.toLocaleString(), color: '#6366f1' },
            { label: 'Nível', value: member.level, color: titleColor },
            { label: 'Sequência', value: `${member.currentStreak}d 🔥`, color: '#f97316' },
            { label: 'Pontos', value: member.totalPoints.toLocaleString(), color: '#f59e0b' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="font-bold text-lg" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Edit fields */}
      {editing && (
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-sm text-white/60 uppercase tracking-wider">Personalização</h3>

          <div>
            <label className="text-xs text-white/50 mb-1 block">Classe</label>
            <div className="flex gap-2">
              {CLASSES.map(c => (
                <button key={c} onClick={() => setForm(p => ({ ...p, class: c }))}
                  className={`flex-1 py-2 rounded-lg text-sm border transition-colors ${
                    form.class === c ? 'border-brand-500/50 bg-brand-600/20 text-brand-400' : 'border-white/10 text-white/50 hover:border-white/20'
                  }`}>
                  {CLASS_ICONS[c]} {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-2 block">Cor do avatar</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(p => ({ ...p, avatarColor: c }))}
                  className="w-8 h-8 rounded-full border-2 transition-all hover:scale-110"
                  style={{ backgroundColor: c, borderColor: form.avatarColor === c ? 'white' : 'transparent' }} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Personal info */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-sm text-white/60 uppercase tracking-wider">Informações Pessoais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {editing ? (
            <>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Telefone</label>
                <input className="input w-full" value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Objetivo</label>
                <input className="input w-full" placeholder="Ex: Ganhar massa"
                  value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Peso (kg)</label>
                <input type="number" step="0.1" className="input w-full" value={form.weight}
                  onChange={e => setForm(p => ({ ...p, weight: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Altura (m)</label>
                <input type="number" step="0.01" className="input w-full" value={form.height}
                  onChange={e => setForm(p => ({ ...p, height: e.target.value }))} />
              </div>
            </>
          ) : (
            <>
              {[
                { label: 'Telefone', value: member.phone || '—' },
                { label: 'Objetivo', value: member.goal || '—' },
                { label: 'Peso', value: member.weight ? `${member.weight} kg` : '—' },
                { label: 'Altura', value: member.height ? `${member.height} m` : '—' },
                { label: 'IMC', value: bmi ? bmi : '—' },
                { label: 'Membro desde', value: new Date(member.joinDate).toLocaleDateString('pt-BR') },
              ].map(f => (
                <div key={f.label}>
                  <p className="text-xs text-white/40">{f.label}</p>
                  <p className="font-medium mt-0.5">{f.value}</p>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Plan info */}
      <div className="card p-5">
        <h3 className="font-semibold text-sm text-white/60 uppercase tracking-wider mb-4">Plano Atual</h3>
        {member.planId ? (
          (() => {
            const plan = plans.find(p => p.id === member.planId)
            return plan ? (
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: plan.color + '20', borderColor: plan.color + '40', border: '1px solid' }}>
                  <Zap size={16} style={{ color: plan.color }} />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{plan.name}</p>
                  <p className="text-sm text-white/40">{plan.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold" style={{ color: plan.color }}>
                    R$ {plan.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-white/40">/mês</p>
                </div>
              </div>
            ) : null
          })()
        ) : (
          <p className="text-white/40 text-sm">Sem plano ativo</p>
        )}
      </div>
    </div>
  )
}
