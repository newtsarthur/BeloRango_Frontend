import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import { formatPrice, formatRelativeTime } from '../../utils/format'

export function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week')

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => activeApi.getAdminOrders(),
  })

  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['adminAnalyticsEvents'],
    queryFn: () => activeApi.getAnalyticsEvents(),
  })

  if (ordersLoading || eventsLoading) return <AdminAnalyticsSkeleton />

  // Calculate metrics
  const now = new Date()
  const periodStart = new Date(now)
  if (period === 'day') periodStart.setDate(now.getDate() - 1)
  else if (period === 'week') periodStart.setDate(now.getDate() - 7)
  else if (period === 'month') periodStart.setMonth(now.getMonth() - 1)

  const periodOrders = orders?.filter(o => new Date(o.created_at) >= periodStart) || []
  const periodEvents = events?.filter(e => new Date(e.timestamp) >= periodStart) || []

  const revenue = periodOrders.reduce((sum, o) => sum + o.total_cents, 0)
  const ordersCount = periodOrders.length
  const avgTicket = ordersCount ? Math.round(revenue / ordersCount) : 0
  const conversionRate = periodEvents.length ? (ordersCount / periodEvents.length) * 100 : 0

  // Top products
  const productViews = new Map<string, { views: number; orders: number; revenue: number }>()
  periodEvents.forEach(e => {
    if (e.event === 'product_view' && e.product_id) {
      const p = productViews.get(e.product_id!) || { views: 0, orders: 0, revenue: 0 }
      p.views++
      productViews.set(e.product_id!, p)
    }
    if (e.event === 'order_completed' && e.product_id) {
      const p = productViews.get(e.product_id!) || { views: 0, orders: 0, revenue: 0 }
      p.orders++
      productViews.set(e.product_id!, p)
    }
  })

  const topProducts = Array.from(productViews.entries())
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 10)

  // Orders by hour
  const ordersByHour = new Array(24).fill(0)
  periodOrders.forEach(o => {
    const hour = new Date(o.created_at).getHours()
    ordersByHour[hour]++
  })

  // Orders by status
  const statusCounts = new Map<string, number>()
  periodOrders.forEach(o => {
    statusCounts.set(o.status, (statusCounts.get(o.status) || 0) + 1)
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-text">Analytics</h1>
          <p className="text-text/60">Métricas de desempenho da loja</p>
        </div>
        <div className="flex gap-2">
          {['day', 'week', 'month'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p as typeof period)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                period === p
                  ? 'bg-brand-orange text-white'
                  : 'bg-surface text-text/70 hover:bg-surface/80'
              }`}
            >
              {p === 'day' ? '24h' : p === 'week' ? '7 dias' : '30 dias'}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Faturamento"
          value={formatPrice(revenue)}
          icon={<RevenueIcon />}
          subtitle={`Pedidos: ${ordersCount}`}
        />
        <MetricCard
          title="Pedidos"
          value={ordersCount.toLocaleString('pt-BR')}
          icon={<OrdersIcon />}
          subtitle={`Ticket médio: ${formatPrice(avgTicket)}`}
        />
        <MetricCard
          title="Conversão"
          value={`${conversionRate.toFixed(1)}%`}
          icon={<ConversionIcon />}
          subtitle={`${periodEvents.length} visualizações`}
        />
        <MetricCard
          title="Ticket médio"
          value={formatPrice(avgTicket)}
          icon={<TicketIcon />}
          subtitle={period === 'day' ? 'Últimas 24h' : period === 'week' ? 'Últimos 7 dias' : 'Últimos 30 dias'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders by Hour */}
        <div className="bg-white rounded-xl border border-surface p-6">
          <h2 className="font-title text-lg text-text mb-4">Pedidos por hora</h2>
          <div className="h-64 flex items-end gap-1" role="img" aria-label="Gráfico de barras de pedidos por hora">
            {ordersByHour.map((count, hour) => {
              const maxCount = Math.max(...ordersByHour, 1)
              const height = (count / maxCount) * 100
              return (
                <div key={hour} className="flex-1 flex flex-col items-end" style={{ minWidth: '24px' }}>
                  <div
                    className="w-full bg-brand-orange rounded-t transition-all duration-300 hover:bg-brand-orange-dark"
                    style={{ height: `${Math.max(height, 4)}%`, minHeight: count > 0 ? '4px' : '0' }}
                    title={`${count} pedido${count !== 1 ? 's' : ''} às ${hour}h`}
                  />
                  <span className="text-xs text-text/50 mt-1">{hour}h</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Orders by Status */}
        <div className="bg-white rounded-xl border border-surface p-6">
          <h2 className="font-title text-lg text-text mb-4">Pedidos por status</h2>
          <div className="space-y-3" role="list">
            {['novo', 'aceito', 'preparando', 'pronto', 'em_rota', 'entregue', 'cancelado'].map(status => {
              const count = statusCounts.get(status) || 0
              const total = ordersCount || 1
              const percentage = (count / total) * 100
              const colors: Record<string, string> = {
                novo: 'bg-blue-500',
                aceito: 'bg-indigo-500',
                preparando: 'bg-yellow-500',
                pronto: 'bg-green-500',
                em_rota: 'bg-purple-500',
                entregue: 'bg-gray-500',
                cancelado: 'bg-red-500',
              }
              const labels: Record<string, string> = {
                novo: 'Novo',
                aceito: 'Aceito',
                preparando: 'Preparando',
                pronto: 'Pronto',
                em_rota: 'Em rota',
                entregue: 'Entregue',
                cancelado: 'Cancelado',
              }
              return (
                <div key={status} className="flex items-center gap-3" role="listitem">
                  <span className="w-24 text-sm text-text/70">{labels[status]}</span>
                  <div className="flex-1 h-4 bg-surface rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[status]} rounded-full transition-all duration-300`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-16 text-right text-sm font-medium text-text">{count}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="p-4 border-b border-surface">
          <h2 className="font-title text-lg text-text">Produtos mais vendidos</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead className="bg-surface/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Produto</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Visualizações</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Pedidos</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Receita</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Taxa conversão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-text/60">
                    Nenhum dado de vendas no período selecionado
                  </td>
                </tr>
              ) : (
                topProducts.map(([productId, data], index) => (
                  <tr key={productId} className="hover:bg-surface/30">
                    <td className="px-4 py-3 font-title text-brand-orange">#{index + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-text">{productId}</p>
                    </td>
                    <td className="px-4 py-3 text-text/70">{data.views}</td>
                    <td className="px-4 py-3 text-text/70">{data.orders}</td>
                    <td className="px-4 py-3 font-title text-brand-orange">{formatPrice(data.revenue)}</td>
                    <td className="px-4 py-3 text-text/70">{data.views ? ((data.orders / data.views) * 100).toFixed(1) + '%' : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="p-4 border-b border-surface flex items-center justify-between">
          <h2 className="font-title text-lg text-text">Pedidos recentes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full" role="table">
            <thead className="bg-surface/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Pedido</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Cliente</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {(orders || []).slice(0, 10).map(order => (
                <tr key={order.id} className="hover:bg-surface/30">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-text">#{order.token.slice(0, 8).toUpperCase()}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-text">{order.customer_name}</p>
                  </td>
                  <td className="px-4 py-3 font-title text-brand-orange">{formatPrice(order.total_cents)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      order.status === 'novo' ? 'bg-blue-100 text-blue-800' :
                      order.status === 'aceito' ? 'bg-indigo-100 text-indigo-800' :
                      order.status === 'preparando' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'pronto' ? 'bg-green-100 text-green-800' :
                      order.status === 'em_rota' ? 'bg-purple-100 text-purple-800' :
                      order.status === 'entregue' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1).replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-text/70">{formatRelativeTime(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, icon, subtitle }: { title: string; value: string; icon: React.ReactNode; subtitle?: string }) {
  return (
    <div className="bg-white rounded-xl border border-surface p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text/60">{title}</p>
          <p className="font-title text-2xl text-text mt-1">{value}</p>
          {subtitle && <p className="text-sm text-text/50 mt-1">{subtitle}</p>}
        </div>
        <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center">
          <span className="w-6 h-6 text-brand-orange" aria-hidden="true">{icon}</span>
        </div>
      </div>
    </div>
  )
}

function RevenueIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
}
function OrdersIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2v-5" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 19a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
}
function ConversionIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
}
function TicketIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2H5zm14 0v12" /></svg>
}

function AdminAnalyticsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-surface p-6">
            <div className="h-4 bg-surface rounded w-1/3 mb-2" />
            <div className="h-8 bg-surface rounded w-1/2" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white rounded-xl border border-surface p-6">
          <div className="h-6 bg-surface rounded w-1/4 mb-4" />
          <div className="h-64 flex items-end gap-1">
            {[...Array(24)].map((_, i) => (
              <div key={i} className="flex-1"><div className="h-20 bg-surface rounded-t" /></div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-surface p-6">
          <div className="h-6 bg-surface rounded w-1/4 mb-4" />
          <div className="space-y-3">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-4 bg-surface rounded w-24" />
                <div className="flex-1 h-4 bg-surface rounded-full" />
                <div className="h-4 bg-surface rounded w-16" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-surface p-6">
        <div className="h-6 bg-surface rounded w-1/4 mb-4" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="grid gap-4 grid-cols-6">
              {[...Array(6)].map((_, j) => (
                <div key={j} className="h-10 bg-surface rounded" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}