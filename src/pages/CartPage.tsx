import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCartStore } from '../hooks/useCartStore'
import { activeApi } from '../services/api'
import { formatPrice } from '../utils/format'
import { CartItem } from '../components/CartItem'
import { CheckoutForm } from '../components/CheckoutForm'
import type { OrderItemAddon } from '../types/api'

export function CartPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { items, totalItems, subtotalCents, clear, hydrate, setStoreSlug } = useCartStore()
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [minOrder, setMinOrder] = useState(0)
  const [meetsMinimum, setMeetsMinimum] = useState(false)
  const [zoneId, setZoneId] = useState<string | null>(null)
  const [type, setType] = useState<'delivery' | 'pickup'>('delivery')
  const [zones, setZones] = useState<any[]>([])
  const [quoteLoading, setQuoteLoading] = useState(false)

  useEffect(() => {
    if (slug) {
      hydrate(slug)
      setStoreSlug(slug)
      // Load zones for delivery
      activeApi.getMenu(slug).then(menu => {
        setZones(menu.zones.filter(z => z.is_active))
        if (menu.zones.length > 0) {
          setZoneId(menu.zones[0].id)
        }
      })
    }
  }, [slug, hydrate, setStoreSlug])

  // Fetch quote when items, zone, or type change
  useEffect(() => {
    if (items.length === 0) return
    const fetchQuote = async () => {
      setQuoteLoading(true)
      try {
        const quote = await activeApi.getQuote({
          store_id: '', // will be filled by API
          items: items.map(i => ({
            product_id: i.productId,
            quantity: i.quantity,
            unit_price_cents: i.unitPriceCents,
            addons: i.addons.map(a => ({
              addon_id: a.addonId,
              option_id: a.optionId,
              quantity: a.quantity,
            })) as OrderItemAddon[],
          })),
          type,
          zone_id: type === 'delivery' ? zoneId : null,
        })
        setDeliveryFee(quote.delivery_fee_cents)
        setMinOrder(quote.min_order_cents)
        setMeetsMinimum(quote.meets_minimum)
      } catch (err) {
        console.error('Failed to fetch quote:', err)
      } finally {
        setQuoteLoading(false)
      }
    }
    fetchQuote()
  }, [items, type, zoneId])

  const totalCents = subtotalCents + deliveryFee

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <svg className="w-20 h-20 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2v-5" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 19a2 2 0 11-4 0 2 2 0 014 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 19a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <h2 className="font-title text-xl text-text mb-2">Seu carrinho está vazio</h2>
        <p className="text-text/60 mb-6">Adicione produtos deliciosos do cardápio</p>
        <button
          onClick={() => navigate(`/${slug}`)}
          className="px-6 py-3 bg-brand-orange text-white rounded-xl font-medium focus-visible-ring"
        >
          Ver cardápio
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="font-title text-2xl text-text">Carrinho</h1>

      {/* Items */}
      <ul className="space-y-3" role="list">
        {items.map((item, idx) => (
          <CartItem
            key={`${item.productId}-${idx}`}
            item={item}
            index={idx}
          />
        ))}
      </ul>

      {/* Delivery/Pickup Toggle */}
      <div className="bg-surface rounded-xl p-4">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer flex-1">
            <input
              type="radio"
              name="orderType"
              value="delivery"
              checked={type === 'delivery'}
              onChange={() => setType('delivery')}
              className="w-4 h-4 text-brand-orange border-surface rounded focus:ring-brand-orange"
            />
            <span className="font-medium text-text">Entrega</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer flex-1">
            <input
              type="radio"
              name="orderType"
              value="pickup"
              checked={type === 'pickup'}
              onChange={() => setType('pickup')}
              className="w-4 h-4 text-brand-orange border-surface rounded focus:ring-brand-orange"
            />
            <span className="font-medium text-text">Retirada</span>
          </label>
        </div>

        {type === 'delivery' && zones.length > 0 && (
          <div className="mt-4">
            <label className="block text-sm text-text/70 mb-2">Bairro de entrega</label>
            <select
              value={zoneId || ''}
              onChange={e => setZoneId(e.target.value || null)}
              className="w-full px-3 py-2 border border-surface rounded-lg bg-white focus-visible-ring text-text"
            >
              <option value="">Selecione o bairro</option>
              {zones.map(zone => (
                <option key={zone.id} value={zone.id}>
                  {zone.name} — {formatPrice(zone.fee_cents)} (mín. {formatPrice(zone.min_order_cents)})
                </option>
              ))}
            </select>
            {!zoneId && <p className="text-xs text-brand-orange mt-1">Selecione um bairro para ver a taxa de entrega</p>}
          </div>
        )}

        {type === 'pickup' && (
          <p className="mt-3 text-sm text-text/60">
            Mínimo para retirada: {formatPrice(minOrder || 1500)}
          </p>
        )}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-surface p-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-text/70">Subtotal</span>
          <span className="font-medium text-text">{formatPrice(subtotalCents)}</span>
        </div>

        {type === 'delivery' && (
          <div className="flex justify-between text-sm">
            <span className="text-text/70">Taxa de entrega</span>
            <span className="font-medium text-text">
              {quoteLoading ? (
                <span className="w-16 h-4 bg-surface animate-pulse rounded" />
              ) : zoneId ? (
                formatPrice(deliveryFee)
              ) : (
                <span className="text-text/50">Selecione o bairro</span>
              )}
            </span>
          </div>
        )}

        <div className="border-t border-surface pt-3 flex justify-between text-lg">
          <span className="font-title text-text">Total</span>
          <span className="font-title text-brand-orange">{formatPrice(totalCents)}</span>
        </div>

        {!meetsMinimum && totalItems > 0 && (
          <p className="text-sm text-brand-orange flex items-center gap-1">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Mínimo de {formatPrice(minOrder)} para {type === 'delivery' ? 'entrega' : 'retirada'}
          </p>
        )}
      </div>

      {/* Checkout */}
      <CheckoutForm
        subtotalCents={subtotalCents}
        deliveryFeeCents={deliveryFee}
        totalCents={totalCents}
        meetsMinimum={meetsMinimum}
        type={type}
        zoneId={zoneId}
        onSuccess={token => {
          clear()
          navigate(`/${slug}/pedido/${token}`)
        }}
      />
    </div>
  )
}