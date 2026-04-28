import { useEffect, useState } from 'react'
import { financialApi, membersApi, plansApi } from '../../services/api'
import type { Payment, FinancialSummary, Member, Plan } from '../../types'
import { DollarSign, TrendingUp, AlertCircle, Clock, Check, X, Plus } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts'

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Paid: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Overdue: 'bg-red-500/20 text-red-400 border-red-500/30',
    Cancelled: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  }
  const labels: Record<string, string> = { Paid: 'Pago', Pending: 'Pendente', Overdue: 'Atrasado', Cancelled: 'Cancelado' }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${map[status] || ''}`}>
      {labels[status] || status}
    </span>
  )
}

export default function AdminFinancial() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [summary, setSummary] = useState<FinancialSummary | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showPayForm, setShowPayForm] = useState<string | null>(null)
  const [form, setForm] = useState({ memberId: '', planId: '', amount: '', dueDate: '', paymentMethod: 'PIX', notes: '' })
  const [payForm, setPayForm] = useState({ paidDate: new Date().toISOString().split('T')[0], paymentMethod: 'PIX' })
  const [saving, setSaving] = useState(false)

  async function loadData() {
    const status = filter === 'all' ? undefined : filter
    const [p, s, m, pl] = await Promise.all([
      financialApi.getAll({ status }),
      financialApi.getSummary(),
      membersApi.getAll(),
      plansApi.getAll(),
    ])
    setPayments(p); setSummary(s); setMembers(m); setPlans(pl)
    setLoading(false)
  }

  useEffect(() => { loadData() }, [filter])

  async function handleCreate() {
    setSaving(true)
    try {
      await financialApi.create({ ...form, amount: parseFloat(form.amount), planId: form.planId || null })
      setShowForm(false)
      loadData()
    } finally { setSaving(false) }
  }

  async function handlePay(id: string) {
    setSaving(true)
    try {
      await financialApi.pay(id, payForm)
      setShowPayForm(null)
      loadData()
    } finally { setSaving(false) }
  }

  if (loading || !summary) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const chartData = summary.monthlyHistory.map(r => ({ name: r.month, receita: Number(r.revenue) }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-white/40 text-sm mt-1">Controle de mensalidades e receitas</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Nova cobrança
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Receita total', value: `R$ ${summary.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: '#10b981' },
          { label: 'Receita do mês', value: `R$ ${summary.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: DollarSign, color: '#6366f1' },
          { label: 'A receber', value: `R$ ${summary.pendingAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: Clock, color: '#f59e0b' },
          { label: 'Em atraso', value: `R$ ${summary.overdueAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: AlertCircle, color: '#ef4444' },
        ].map(c => (
          <div key={c.label} className="card p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: c.color + '20' }}>
              <c.icon size={18} style={{ color: c.color }} />
            </div>
            <div>
              <p className="text-lg font-bold">{c.value}</p>
              <p className="text-xs text-white/40">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Bar chart */}
        <div className="xl:col-span-2 card p-5">
          <h2 className="text-base font-semibold mb-4">Histórico de Receita</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }}
                tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                formatter={(v: number) => [`R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Receita']}
              />
              <Bar dataKey="receita" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown */}
        <div className="card p-5">
          <h2 className="text-base font-semibold mb-4">Resumo</h2>
          <div className="space-y-3">
            {[
              { label: 'Pagos', count: summary.paidCount, color: '#10b981' },
              { label: 'Pendentes', count: summary.pendingCount, color: '#f59e0b' },
              { label: 'Atrasados', count: summary.overdueCount, color: '#ef4444' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-sm text-white/60">{s.label}</span>
                </div>
                <span className="font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {['all', 'Paid', 'Pending', 'Overdue'].map(f => (
          <button key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-brand-600/30 text-brand-400 border border-brand-500/30' : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}>
            {{ all: 'Todos', Paid: 'Pagos', Pending: 'Pendentes', Overdue: 'Atrasados' }[f]}
          </button>
        ))}
      </div>

      {/* Payments table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-white/40 text-xs">
                <th className="px-4 py-3 text-left">Membro</th>
                <th className="px-4 py-3 text-left">Plano</th>
                <th className="px-4 py-3 text-left">Valor</th>
                <th className="px-4 py-3 text-left">Vencimento</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 font-medium">{p.memberName}</td>
                  <td className="px-4 py-3 text-white/60">{p.planName}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-400">
                    R$ {p.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3 text-white/60">
                    {new Date(p.dueDate).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {(p.status === 'Pending' || p.status === 'Overdue') && (
                      <button onClick={() => setShowPayForm(p.id)}
                        className="btn-primary py-1 px-3 text-xs flex items-center gap-1 ml-auto">
                        <Check size={12} /> Registrar pagto
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New payment modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="card w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Nova Cobrança</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Membro</label>
                <select className="input w-full" value={form.memberId} onChange={e => {
                  const m = members.find(m => m.id === e.target.value)
                  setForm(p => ({ ...p, memberId: e.target.value, planId: m?.planId || '', amount: plans.find(pl => pl.id === m?.planId)?.price?.toString() || '' }))
                }}>
                  <option value="">Selecione...</option>
                  {members.filter(m => m.isActive).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Plano</label>
                <select className="input w-full" value={form.planId} onChange={e => {
                  const pl = plans.find(p => p.id === e.target.value)
                  setForm(p => ({ ...p, planId: e.target.value, amount: pl?.price?.toString() || '' }))
                }}>
                  <option value="">Selecione...</option>
                  {plans.map(p => <option key={p.id} value={p.id}>{p.name} — R$ {p.price}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Valor (R$)</label>
                <input type="number" step="0.01" className="input w-full" value={form.amount}
                  onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Vencimento</label>
                <input type="date" className="input w-full" value={form.dueDate}
                  onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} />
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

      {/* Register payment modal */}
      {showPayForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="card w-full max-w-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Registrar Pagamento</h2>
              <button onClick={() => setShowPayForm(null)} className="text-white/40"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Data do pagamento</label>
                <input type="date" className="input w-full" value={payForm.paidDate}
                  onChange={e => setPayForm(p => ({ ...p, paidDate: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Forma de pagamento</label>
                <select className="input w-full" value={payForm.paymentMethod}
                  onChange={e => setPayForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                  <option>PIX</option>
                  <option>Cartão</option>
                  <option>Dinheiro</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowPayForm(null)} className="btn-secondary flex-1">Cancelar</button>
                <button onClick={() => handlePay(showPayForm!)} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-1">
                  <Check size={14} /> Confirmar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
