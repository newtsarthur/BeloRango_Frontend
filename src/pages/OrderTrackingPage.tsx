import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { activeApi } from '../services/api'
import { formatPrice, formatDateTime, statusLabels, statusColors } from '../utils/format'
import type { OrderStatus } from '../types/api'

const STATUS_ORDER: OrderStatus[] = ['novo', 'aceito', 'preparando', 'pronto', 'em_rota', 'entregue']

export function OrderTrackingPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)

  const { data: order, isLoading, error, refetch } = useQuery({
    queryKey: ['order', token],
    queryFn: () => activeApi.trackOrder(token!),
    enabled: !!token,
    refetchInterval: 15000, // Poll every 15 seconds
  })

  useEffect(() => {
    if (order) {
      const idx = STATUS_ORDER.indexOf(order.status)
      setCurrentStep(Math.max(0, idx))
    }
  }, [order])

  // Refresh when status changes
  useEffect(() => {
    if (order && order.status === 'entregue') {
      // Stop polling
    }
  }, [order?.status])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <OrderHeaderSkeleton />
        <OrderTimelineSkeleton />
        <OrderItemsSkeleton />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h2 className="text-lg font-medium text-text mb-2">Pedido não encontrado</h2>
        <p className="text-sm text-text/60 mb-4">Verifique o código do pedido e tente novamente.</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-brand-orange text-white rounded-lg focus-visible-ring"
        >
          Voltar
        </button>
      </div>
    )
  }

  if (!order) return null

  const isDelivered = order.status === 'entregue'
  const isCancelled = order.status === 'cancelado'

  return (
    <div className="space-y-6">
      {/* Order Header */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="font-title text-xl text-text">Pedido #{order.token.slice(0, 8).toUpperCase()}</h1>
              <p className="text-sm text-text/60 mt-1">{formatDateTime(order.created_at)}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
              {statusLabels[order.status]}
            </span>
          </div>

          {/* Progress Timeline */}
          <div className="relative">
            <div className="absolute left-0 top-4 bottom-0 w-0.5 bg-surface" style={{ left: '1.5rem' }} />
            {STATUS_ORDER.map((status, idx) => (
              <div key={status} className="relative flex items-start gap-4 mb-6">
                <div
                  className={`relative flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center z-10 ${
                    idx <= currentStep
                      ? 'bg-brand-orange border-brand-orange'
                      : 'bg-white border-surface'
                  }`}
                  style={{ width: '3rem', height: '3rem' }}
                >
                  {idx < currentStep && (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {idx === currentStep && !isDelivered && !isCancelled && (
                    <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  )}
                  {isDelivered && idx === STATUS_ORDER.length - 1 && (
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 pt-1">
                  <h3 className={`font-medium text-sm ${idx <= currentStep ? 'text-text' : 'text-text/50'}`}>
                    {statusLabels[status]}
                  </h3>
                  {order.estimated_ready_at && status === 'preparando' && (
                    <p className="text-xs text-text/60 mt-0.5">
                      Previsão: {formatTime(order.estimated_ready_at)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-surface px-4 py-4 sm:px-6 sm:py-4 border-t border-surface/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text/70">{order.items.length} item{order.items.length > 1 ? 's' : ''}</p>
              <p className="font-title text-lg text-brand-orange">{formatPrice(order.total_cents)}</p>
            </div>
            <div className="text-right text-sm text-text/60">
              <p>{order.type === 'delivery' ? 'Entrega' : 'Retirada'}</p>
              {order.address && <p>{order.address}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-surface">
          <h2 className="font-title text-lg text-text">Itens do pedido</h2>
        </div>
        <ul className="divide-y divide-surface" role="list">
          {order.items.map((item, idx) => (
            <li key={idx} className="px-4 py-3 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-text">{item.product_name}</h3>
                  <p className="text-sm text-text/60">Qtd: {item.quantity} × {formatPrice(item.unit_price_cents)}</p>
                  {item.addons.length > 0 && (
                    <ul className="mt-1 space-y-0.5">
                      {item.addons.map((addon, aIdx) => (
                        <li key={aIdx} className="text-xs text-text/50 flex items-center gap-1">
                          <span>+ {addon.option_name}</span>
                          {addon.price_cents > 0 && (
                            <span className="text-brand-orange">(+{formatPrice(addon.price_cents)})</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className="font-title text-brand-orange whitespace-nowrap">
                  {formatPrice(item.unit_price_cents * item.quantity + item.addons.reduce((s, a) => s + a.price_cents * a.quantity, 0))}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {/* Totals */}
        <div className="px-4 py-3 sm:px-6 bg-surface/50 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-text/70">Subtotal</span>
            <span className="font-medium text-text">{formatPrice(order.subtotal_cents)}</span>
          </div>
          {order.delivery_fee_cents > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-text/70">Taxa de entrega</span>
              <span className="font-medium text-text">{formatPrice(order.delivery_fee_cents)}</span>
            </div>
          )}
          <div className="border-t border-surface/50 pt-2 flex justify-between text-lg">
            <span className="font-title text-text">Total</span>
            <span className="font-title text-brand-orange">{formatPrice(order.total_cents)}</span>
          </div>
        </div>
      </div>

      {/* Customer Info */}
      <div className="bg-white rounded-xl border border-surface p-4 sm:p-6">
        <h2 className="font-title text-lg text-text mb-4">Dados do cliente</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-text/70">Nome</dt>
            <dd className="font-medium text-text">{order.customer_name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-text/70">Telefone</dt>
            <dd className="font-medium text-text">{order.customer_phone}</dd>
          </div>
          {order.address && (
            <div className="flex justify-between">
              <dt className="text-text/70">Endereço</dt>
              <dd className="font-medium text-text text-right max-w-[60%]">{order.address}</dd>
            </div>
          )}
          {order.neighborhood && (
            <div className="flex justify-between">
              <dt className="text-text/70">Bairro</dt>
              <dd className="font-medium text-text">{order.neighborhood}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* Actions */}
      {!isDelivered && !isCancelled && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-4 z-30">
          <button
            onClick={() => refetch()}
            className="w-full bg-white border border-surface text-text py-3 rounded-xl font-medium focus-visible-ring"
          >
            Atualizar status
          </button>
        </div>
      )}

      {isDelivered && (
        <div className="text-center py-8">
          <svg className="w-16 h-16 mx-auto text-green-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="font-title text-xl text-text mb-2">Pedido entregue!</h2>
          <p className="text-text/60 mb-6">Obrigado por escolher o Belo Rango. Volte sempre!</p>
          <button
            onClick={() => navigate(`/${token?.split('-')[0] || 'belorango'}`)}
            className="px-6 py-3 bg-brand-orange text-white rounded-xl font-medium focus-visible-ring"
          >
            Fazer outro pedido
          </button>
        </div>
      )}
    </div>
  )
}

function OrderHeaderSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-surface p-4 animate-pulse space-y-4">
      <div className="h-6 bg-surface rounded w-1/2" />
      <div className="h-4 bg-surface rounded w-1/3" />
    </div>
  )
}

function OrderTimelineSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-surface p-4 animate-pulse space-y-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="w-8 h-8 rounded-full bg-surface flex-shrink-0" />
          <div className="flex-1">
            <div className="h-4 bg-surface rounded w-1/4" />
            <div className="h-3 bg-surface rounded w-1/6 mt-1" />
          </div>
        </div>
      ))}
    </div>
  )
}

function OrderItemsSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-surface overflow-hidden animate-pulse">
      <div className="px-4 py-3 border-b border-surface">
        <div className="h-5 bg-surface rounded w-1/4" />
      </div>
      <div className="divide-y divide-surface">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="px-4 py-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <div className="h-4 bg-surface rounded w-3/4" />
                <div className="h-3 bg-surface rounded w-1/2 mt-1" />
              </div>
              <div className="h-6 bg-surface rounded w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function formatTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}