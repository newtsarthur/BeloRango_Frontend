import { useState } from 'react'
import { activeApi } from '../services/api'
import { formatPrice } from '../utils/format'
import type { OrderRequest, OrderItemAddon } from '../types/api'
import { useCartStore } from '../hooks/useCartStore'

interface CheckoutFormProps {
  subtotalCents: number
  deliveryFeeCents: number
  totalCents: number
  meetsMinimum: boolean
  type: 'delivery' | 'pickup'
  zoneId: string | null
  onSuccess: (token: string) => void
}

export function CheckoutForm({ subtotalCents, deliveryFeeCents, totalCents, meetsMinimum, type, zoneId, onSuccess }: CheckoutFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    address: '',
    neighborhood: '',
    notes: '',
    payment_method: 'cash_on_delivery' as 'cash_on_delivery' | 'pix',
    marketing_opt_in: false,
    marketing_whatsapp: '',
    marketing_email: '',
  })

  const validate = () => {
    const newErrors: Record<string, string> = {}

    if (!form.customer_name.trim()) newErrors.customer_name = 'Nome é obrigatório'
    if (!form.customer_phone.trim()) newErrors.customer_phone = 'Telefone é obrigatório'
    else if (!/^\d{10,11}$/.test(form.customer_phone.replace(/\D/g, ''))) newErrors.customer_phone = 'Telefone inválido'
    if (form.customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) newErrors.customer_email = 'E-mail inválido'
    if (type === 'delivery' && !form.address.trim()) newErrors.address = 'Endereço é obrigatório para entrega'
    if (type === 'delivery' && !form.neighborhood.trim()) newErrors.neighborhood = 'Bairro é obrigatório para entrega'
    if (!meetsMinimum) newErrors.minimum = `Pedido mínimo de ${formatPrice(type === 'delivery' ? deliveryFeeCents + subtotalCents : subtotalCents)}`

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const { items: cartItems } = useCartStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || submitting) return

    setSubmitting(true)
    try {
      const order: OrderRequest = {
        store_id: '', // API will fill from slug
        items: cartItems.map(i => ({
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
        address: type === 'delivery' ? form.address : null,
        neighborhood: type === 'delivery' ? form.neighborhood : null,
        notes: form.notes || null,
        customer_name: form.customer_name,
        customer_phone: form.customer_phone.replace(/\D/g, ''),
        customer_email: form.customer_email || null,
        payment_method: form.payment_method,
        marketing_opt_in: form.marketing_opt_in,
        marketing_whatsapp: form.marketing_opt_in ? form.marketing_whatsapp.replace(/\D/g, '') : null,
        marketing_email: form.marketing_opt_in ? form.marketing_email : null,
      }

      const response = await activeApi.createOrder(order)
      onSuccess(response.token)
    } catch (err: any) {
      setErrors({ submit: err.message || 'Erro ao criar pedido. Tente novamente.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <h2 className="font-title text-lg text-text">Finalizar pedido</h2>

      {/* Customer Info */}
      <fieldset className="space-y-3">
        <legend className="font-medium text-text">Seus dados</legend>

        <div>
          <label htmlFor="name" className="block text-sm text-text/70 mb-1">Nome completo *</label>
          <input
            id="name"
            type="text"
            value={form.customer_name}
            onChange={e => setForm(f => ({ ...f, customer_name: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg bg-white focus-visible-ring ${
              errors.customer_name ? 'border-red-500' : 'border-surface'
            }`}
            autoComplete="name"
            disabled={submitting}
          />
          {errors.customer_name && <p className="text-xs text-red-500 mt-1">{errors.customer_name}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm text-text/70 mb-1">Telefone *</label>
          <input
            id="phone"
            type="tel"
            value={form.customer_phone}
            onChange={e => setForm(f => ({ ...f, customer_phone: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg bg-white focus-visible-ring ${
              errors.customer_phone ? 'border-red-500' : 'border-surface'
            }`}
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            disabled={submitting}
          />
          {errors.customer_phone && <p className="text-xs text-red-500 mt-1">{errors.customer_phone}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm text-text/70 mb-1">E-mail (opcional)</label>
          <input
            id="email"
            type="email"
            value={form.customer_email}
            onChange={e => setForm(f => ({ ...f, customer_email: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg bg-white focus-visible-ring ${
              errors.customer_email ? 'border-red-500' : 'border-surface'
            }`}
            autoComplete="email"
            placeholder="seu@email.com"
            disabled={submitting}
          />
          {errors.customer_email && <p className="text-xs text-red-500 mt-1">{errors.customer_email}</p>}
        </div>
      </fieldset>

      {/* Delivery Address */}
      {type === 'delivery' && (
        <fieldset className="space-y-3">
          <legend className="font-medium text-text">Endereço de entrega</legend>

          <div>
            <label htmlFor="address" className="block text-sm text-text/70 mb-1">Endereço completo *</label>
            <textarea
              id="address"
              value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              rows={2}
              className={`w-full px-3 py-2 border rounded-lg bg-white focus-visible-ring ${
                errors.address ? 'border-red-500' : 'border-surface'
              }`}
              placeholder="Rua, número, complemento, ponto de referência..."
              disabled={submitting}
            />
            {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="neighborhood" className="block text-sm text-text/70 mb-1">Bairro *</label>
            <input
              id="neighborhood"
              type="text"
              value={form.neighborhood}
              onChange={e => setForm(f => ({ ...f, neighborhood: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg bg-white focus-visible-ring ${
                errors.neighborhood ? 'border-red-500' : 'border-surface'
              }`}
              disabled={submitting}
            />
            {errors.neighborhood && <p className="text-xs text-red-500 mt-1">{errors.neighborhood}</p>}
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm text-text/70 mb-1">Observações (opcional)</label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
              placeholder="Ex: Interfone 123, porta azul, chamar no portão..."
              disabled={submitting}
            />
          </div>
        </fieldset>
      )}

      {/* Pickup info */}
      {type === 'pickup' && (
        <div className="bg-surface rounded-xl p-4">
          <p className="text-sm text-text/70 flex items-center gap-2">
            <svg className="w-5 h-5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Retire na loja: Rua das Flores, 123 — Centro. Informe o número do pedido na retirada.
          </p>
        </div>
      )}

      {/* Payment */}
      <fieldset className="space-y-3">
        <legend className="font-medium text-text">Pagamento</legend>
        <div className="space-y-2">
          <label className="flex items-center gap-3 p-3 border border-surface rounded-lg cursor-pointer hover:bg-surface/50">
            <input
              type="radio"
              name="payment"
              value="cash_on_delivery"
              checked={form.payment_method === 'cash_on_delivery'}
              onChange={e => setForm(f => ({ ...f, payment_method: e.target.value as 'cash_on_delivery' }))}
              className="w-4 h-4 text-brand-orange border-surface rounded focus:ring-brand-orange"
              disabled={submitting}
            />
            <div className="flex-1">
              <span className="font-medium text-text">Dinheiro na entrega</span>
              <p className="text-xs text-text/60">Pague ao receber (espécie ou PIX na maquininha)</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 border border-surface rounded-lg cursor-pointer hover:bg-surface/50">
            <input
              type="radio"
              name="payment"
              value="pix"
              checked={form.payment_method === 'pix'}
              onChange={e => setForm(f => ({ ...f, payment_method: e.target.value as 'pix' }))}
              className="w-4 h-4 text-brand-orange border-surface rounded focus:ring-brand-orange"
              disabled={submitting}
            />
            <div className="flex-1">
              <span className="font-medium text-text">PIX</span>
              <p className="text-xs text-text/60">QR code será enviado no WhatsApp após o pedido</p>
            </div>
          </label>
        </div>
      </fieldset>

      {/* Marketing Opt-in */}
      <fieldset className="space-y-3 border-t border-surface pt-4">
        <legend className="font-medium text-text">Receber novidades</legend>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.marketing_opt_in}
            onChange={e => setForm(f => ({ ...f, marketing_opt_in: e.target.checked }))}
            className="w-4 h-4 mt-0.5 text-brand-orange border-surface rounded focus:ring-brand-orange"
            disabled={submitting}
          />
          <div className="flex-1">
            <span className="font-medium text-text">Quero receber promoções e cupons por WhatsApp/e-mail</span>
          </div>
        </label>

        {form.marketing_opt_in && (
          <div className="space-y-2 pl-7">
            <div>
              <label htmlFor="mkt-whatsapp" className="block text-sm text-text/70 mb-1">WhatsApp para promoções</label>
              <input
                id="mkt-whatsapp"
                type="tel"
                value={form.marketing_whatsapp}
                onChange={e => setForm(f => ({ ...f, marketing_whatsapp: e.target.value }))}
                className="w-full px-3 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
                placeholder="(11) 99999-9999"
                disabled={submitting}
              />
            </div>
            <div>
              <label htmlFor="mkt-email" className="block text-sm text-text/70 mb-1">E-mail para promoções</label>
              <input
                id="mkt-email"
                type="email"
                value={form.marketing_email}
                onChange={e => setForm(f => ({ ...f, marketing_email: e.target.value }))}
                className="w-full px-3 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
                placeholder="seu@email.com"
                disabled={submitting}
              />
            </div>
          </div>
        )}
      </fieldset>

      {/* Submit */}
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm" role="alert">
          {errors.submit}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !meetsMinimum}
        className="w-full bg-brand-orange text-white py-3 rounded-xl font-medium text-lg focus-visible-ring disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Processando...
          </span>
        ) : (
          `Confirmar pedido — ${formatPrice(totalCents)}`
        )}
      </button>

      <p className="text-xs text-text/50 text-center">
        Ao confirmar, você concorda com nossos Termos de Uso e Política de Privacidade.
      </p>
    </form>
  )
}