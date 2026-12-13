import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import { formatPrice, formatRelativeTime, statusLabels, statusColors } from '../../utils/format'
import type { OrderStatus } from '../../types/api'

const STATUS_ORDER: OrderStatus[] = ['novo', 'aceito', 'preparando', 'pronto', 'em_rota', 'entregue', 'cancelado']

export function AdminOrdersPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  const { data: orders, isLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => activeApi.getAdminOrders(),
    refetchInterval: 30000,
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      activeApi.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] })
    },
  })

  const filteredOrders = orders?.filter(order => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false
    if (search) {
      const term = search.toLowerCase()
      return (
        order.token.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_phone.includes(term)
      )
    }
    return true
  }) || []

  if (isLoading) {
    return <AdminOrdersSkeleton />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-text">Pedidos</h1>
          <p className="text-text/60">Gerencie todos os pedidos da loja</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-surface p-4 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['all', ...STATUS_ORDER].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status as any)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-brand-orange text-white'
                  : 'bg-surface text-text/70 hover:bg-surface/80'
              }`}
            >
              {status === 'all' ? 'Todos' : statusLabels[status as OrderStatus]}
            </button>
          ))}
        </div>

        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por código, nome ou telefone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl border border-surface p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2v-5" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 19a2 2 0 11-4 0 2 2 0 014 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 19a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h3 className="font-title text-lg text-text mb-1">Nenhum pedido encontrado</h3>
          <p className="text-text/60">{search ? 'Tente alterar a busca' : 'Os pedidos aparecerão aqui'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead className="bg-surface/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Pedido</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Tipo</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Hora</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text/60 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-surface/30">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm text-text">#{order.token.slice(0, 8).toUpperCase()}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-text">{order.customer_name}</p>
                        <p className="text-sm text-text/60">{order.customer_phone}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${
                        order.type === 'delivery'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {order.type === 'delivery' ? '🚚' : '🏪'} {order.type === 'delivery' ? 'Entrega' : 'Retirada'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-title text-brand-orange">{formatPrice(order.total_cents)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={e => updateStatusMutation.mutate({ id: order.id, status: e.target.value as OrderStatus })}
                        disabled={updateStatusMutation.isPending}
                        className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColors[order.status]} focus-visible-ring`}
                      >
                        {STATUS_ORDER.map(s => (
                          <option key={s} value={s}>{statusLabels[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-text/70">{formatRelativeTime(order.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => navigator.clipboard.writeText(order.token)}
                        className="p-1.5 rounded-lg hover:bg-surface text-text/60 focus-visible-ring"
                        title="Copiar código"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function AdminOrdersSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="bg-white rounded-xl border border-surface p-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex-shrink-0 h-8 w-24 bg-surface rounded-full" />
          ))}
        </div>
        <div className="h-10 bg-surface rounded-lg mt-4" />
      </div>
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="hover:bg-surface/30">
                  {[...Array(7)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-surface rounded w-full" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}