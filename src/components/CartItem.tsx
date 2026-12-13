import { formatPrice } from '../utils/format'
import { useCartStore } from '../hooks/useCartStore'
import type { CartItem as CartItemType } from '../utils/storage'

interface CartItemProps {
  item: CartItemType
  index: number
}

export function CartItem({ item, index }: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore()

  const itemTotal = item.unitPriceCents * item.quantity

  return (
    <li className="bg-white rounded-xl border border-surface overflow-hidden">
      <div className="p-3 sm:p-4">
        <div className="flex gap-3">
          {/* Product info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-title text-sm text-text truncate">
                Produto {index + 1} (ID: {item.productId.slice(-6)})
              </h3>
              <span className="font-title text-lg text-brand-orange whitespace-nowrap">
                {formatPrice(itemTotal)}
              </span>
            </div>

            {item.addons.length > 0 && (
              <div className="mt-2 space-y-1">
                {item.addons.map((addon, aIdx) => (
                  <div key={aIdx} className="flex items-center gap-1 text-xs text-text/60">
                    <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Opção {addon.optionId.slice(-4)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quantity controls */}
        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
            className="w-8 h-8 rounded-lg border border-surface flex items-center justify-center hover:bg-surface focus-visible-ring"
            aria-label="Diminuir quantidade"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="w-10 text-center font-medium text-text">{item.quantity}</span>
          <button
            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
            className="w-8 h-8 rounded-lg border border-surface flex items-center justify-center hover:bg-surface focus-visible-ring"
            aria-label="Aumentar quantidade"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={() => removeItem(item.productId)}
            className="w-8 h-8 rounded-lg border border-surface flex items-center justify-center hover:bg-red-50 text-red-500 focus-visible-ring"
            aria-label="Remover item"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
}