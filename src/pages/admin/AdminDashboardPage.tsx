import { useQuery } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import { formatPrice } from '../../utils/format'

export function AdminDashboardPage() {
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: () => activeApi.getDashboard(),
    refetchInterval: 60000,
  })

  const { data: stockAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['adminStockAlerts'],
    queryFn: () => activeApi.getStockAlerts(),
  })

  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['adminAIInsights'],
    queryFn: () => activeApi.getAIInsights(),
  })

  if (metricsLoading) return <DashboardSkeleton />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-title text-2xl text-text">Dashboard</h1>
        <p className="text-text/60">Visão geral da loja</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Faturamento do mês"
          value={formatPrice(metrics?.revenue_month_cents || 0)}
          icon={<RevenueIcon />}
          trend="+12%"
          trendPositive
        />
        <MetricCard
          title="Pedidos do mês"
          value={metrics?.orders_count?.toLocaleString('pt-BR') || '0'}
          icon={<OrdersIcon />}
          trend="+8%"
          trendPositive
        />
        <MetricCard
          title="Ticket médio"
          value={formatPrice(metrics?.avg_ticket_cents || 0)}
          icon={<TicketIcon />}
          trend="+3%"
          trendPositive
        />
        <MetricCard
          title="Conversão"
          value={`${((metrics?.conversion_rate ?? 0) * 100).toFixed(1)}%`}
          icon={<ConversionIcon />}
          trend="-1%"
          trendPositive={false}
        />
      </div>

      {/* Alerts & Insights */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Stock Alerts */}
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="px-4 py-3 border-b border-surface flex items-center justify-between">
            <h2 className="font-title text-lg text-text flex items-center gap-2">
              <svg className="w-5 h-5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Estoque baixo
            </h2>
            <span className="text-xs text-text/50">{stockAlerts?.length || 0} alertas</span>
          </div>
          <div className="divide-y divide-surface">
            {alertsLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="px-4 py-3 animate-pulse">
                  <div className="h-4 bg-surface rounded w-1/2" />
                  <div className="h-3 bg-surface rounded w-1/3 mt-1" />
                </div>
              ))
            ) : stockAlerts && stockAlerts.length > 0 ? (
              stockAlerts.map(alert => (
                <div key={alert.product_id} className="px-4 py-3 hover:bg-surface/30">
                  <p className="font-medium text-text">{alert.product_name}</p>
                  <p className="text-sm text-text/60">
                    {alert.current_qty} disponíveis (mínimo: {alert.min_qty})
                  </p>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center">
                <svg className="w-12 h-12 mx-auto text-surface mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-text/60">Estoque OK — nenhum alerta</p>
              </div>
            )}
          </div>
        </div>

        {/* AI Insights */}
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="px-4 py-3 border-b border-surface flex items-center justify-between">
            <h2 className="font-title text-lg text-text flex items-center gap-2">
              <svg className="w-5 h-5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Consultor IA
            </h2>
            <span className="text-xs text-text/50">{insights?.length || 0} insights</span>
          </div>
          <div className="divide-y divide-surface">
            {insightsLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="px-4 py-3 animate-pulse">
                  <div className="h-4 bg-surface rounded w-3/4" />
                  <div className="h-3 bg-surface rounded w-full mt-1" />
                </div>
              ))
            ) : insights && insights.length > 0 ? (
              insights.map((insight, i) => (
                <div key={i} className="px-4 py-3 hover:bg-surface/30">
                  <div className="flex items-start gap-2">
                    <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                      insight.priority === 'high' ? 'bg-red-100 text-red-800' :
                      insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {insight.priority === 'high' ? 'Alta' : insight.priority === 'medium' ? 'Média' : 'Baixa'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-text">{insight.title}</p>
                      <p className="text-sm text-text/60 mt-0.5">{insight.description}</p>
                      <p className="text-xs text-brand-orange mt-1 font-medium">{insight.action}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-8 text-center">
                <p className="text-text/60">Nenhum insight no momento</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Preview */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-surface flex items-center justify-between">
          <h2 className="font-title text-lg text-text">Pedidos recentes</h2>
          <a href="/admin/pedidos" className="text-sm text-brand-orange hover:underline">Ver todos</a>
        </div>
        <div className="divide-y divide-surface">
          {/* This would come from the orders query - simplified for now */}
          <div className="px-4 py-3 text-center text-text/60">Carregando pedidos...</div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ title, value, icon: Icon, trend, trendPositive }: {
  title: string
  value: string
  icon: React.ReactNode
  trend: string
  trendPositive: boolean
}) {
  return (
    <div className="bg-white rounded-xl border border-surface p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text/60">{title}</p>
          <p className="font-title text-2xl text-text mt-1">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center text-brand-orange">
          {Icon}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1">
        <span className={`text-sm font-medium ${trendPositive ? 'text-green-600' : 'text-red-600'}`}>
          {trendPositive ? '↑' : '↓'} {trend}
        </span>
        <span className="text-xs text-text/50">vs mês anterior</span>
      </div>
    </div>
  )
}

function RevenueIcon() {
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
}
function OrdersIcon() {
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2v-5" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 19a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
}
function TicketIcon() {
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
}
function ConversionIcon() {
  return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-surface p-4">
            <div className="h-4 bg-surface rounded w-1/2" />
            <div className="h-8 bg-surface rounded w-1/3 mt-2" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-surface p-4">
            <div className="h-5 bg-surface rounded w-1/3 mb-3" />
            <div className="space-y-3">
              {[...Array(3)].map((_, j) => (
                <div key={j} className="h-12 bg-surface rounded" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}