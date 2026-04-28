import { useEffect, useState } from 'react'
import { dashboardApi } from '../../services/api'
import type { DashboardSummary } from '../../types'
import {
  Users, DollarSign, TrendingUp, AlertTriangle,
  Dumbbell, Calendar, Crown, Flame
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts'

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType, label: string, value: string | number, sub?: string, color: string
}) {
  return (
    <div className="card p-4 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0`}
        style={{ backgroundColor: color + '20' }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-white/50">{label}</p>
        {sub && <p className="text-xs text-white/30 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

const TITLE_COLORS: Record<string, string> = {
  Novato: '#94a3b8', Guerreiro: '#22c55e', Veterano: '#3b82f6',
  Elite: '#a855f7', Mestre: '#f97316', Lenda: '#eab308'
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.getSummary().then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data) return null

  const chartData = data.revenueChart.map(r => ({
    name: r.month,
    receita: Number(r.revenue),
    pagamentos: r.payments,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-white/40 text-sm mt-1">Visão geral da academia</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Membros ativos" value={data.activeMembers}
          sub={`+${data.newMembersThisMonth} este mês`} color="#6366f1" />
        <StatCard icon={DollarSign} label="Receita mensal" value={`R$ ${data.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          sub="Mês atual" color="#10b981" />
        <StatCard icon={AlertTriangle} label="Pagamentos atrasados" value={data.overduePayments}
          sub={`${data.pendingPayments} pendentes`} color="#f59e0b" />
        <StatCard icon={Dumbbell} label="Treinos hoje" value={data.workoutsToday}
          sub={`${data.workoutsThisWeek} esta semana`} color="#8b5cf6" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="xl:col-span-2 card p-5">
          <h2 className="text-base font-semibold mb-4">Receita Mensal</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
              <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }}
                tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                formatter={(v: number) => [`R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Receita']}
              />
              <Area type="monotone" dataKey="receita" stroke="#6366f1" fill="url(#colorReceita)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top members */}
        <div className="card p-5">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
            <Crown size={16} className="text-yellow-400" />
            Top Membros
          </h2>
          <div className="space-y-3">
            {data.topMembers.map((m, i) => (
              <div key={m.id} className="flex items-center gap-3">
                <span className="w-5 text-center text-xs font-bold text-white/30">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}°`}
                </span>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border flex-shrink-0"
                  style={{ backgroundColor: m.avatarColor + '30', borderColor: m.avatarColor + '60', color: m.avatarColor }}>
                  {m.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{m.name}</p>
                  <p className="text-xs text-white/40">Nv. {m.level} · {m.totalPoints.toLocaleString()} pts</p>
                </div>
                <div className="flex items-center gap-1 text-orange-400 text-xs">
                  <Flame size={12} />
                  {m.currentStreak}d
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick numbers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-brand-400">{data.totalMembers}</p>
          <p className="text-xs text-white/40 mt-1">Total membros</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-emerald-400">
            R$ {data.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-white/40 mt-1">Receita total</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-purple-400">{data.workoutsThisWeek}</p>
          <p className="text-xs text-white/40 mt-1">Treinos esta semana</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-red-400">{data.overduePayments}</p>
          <p className="text-xs text-white/40 mt-1">Pagtos. atrasados</p>
        </div>
      </div>
    </div>
  )
}
