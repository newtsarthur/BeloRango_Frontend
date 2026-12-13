import { useState } from 'react'
import { formatPrice } from '../utils/format'
import { useCartStore } from '../hooks/useCartStore'
import type { Product } from '../types/api'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  inCart: boolean
  showCategory?: boolean
  disabled?: boolean
}

export function ProductCard({ product, onAddToCart, inCart, showCategory = false, disabled = false }: ProductCardProps) {
  const [showAddons, setShowAddons] = useState(false)
  const hasRequiredAddons = product.addons.some(a => a.required)
  const showAddonIndicator = product.addons.length > 0

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return
    if (hasRequiredAddons) {
      setShowAddons(true)
    } else {
      onAddToCart(product)
    }
  }

  if (disabled) {
    return (
      <article className="bg-surface rounded-xl border border-surface overflow-hidden opacity-50 relative group">
        {product.image_thumb_url && (
          <img
            src={product.image_thumb_url}
            alt=""
            className="w-full h-32 object-cover"
            width="180"
            height="128"
            loading="lazy"
          />
        )}
        <div className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-title text-sm text-text truncate">{product.name}</h3>
              {showCategory && product.category_id && (
                <span className="text-xs text-text/50 mt-0.5 block">{product.category_id}</span>
              )}
              {product.description && (
                <p className="text-xs text-text/60 mt-1 line-clamp-2">{product.description}</p>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-title text-lg text-text">{formatPrice(product.price_cents)}</span>
            <span className="text-xs text-text/50 bg-white/50 px-2 py-1 rounded">Indisponível</span>
          </div>
        </div>
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
          <span className="text-white text-sm font-medium px-3 py-1 rounded-full bg-black/50">Indisponível</span>
        </div>
      </article>
    )
  }

  return (
    <article className="bg-white rounded-xl border border-surface overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
      {product.image_thumb_url && (
        <img
          src={product.image_thumb_url}
          alt=""
          className="w-full h-32 object-cover"
          width="180"
          height="128"
          loading="lazy"
        />
      )}

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-title text-sm text-text truncate">{product.name}</h3>
            {showCategory && (
              <span className="text-xs text-text/50 mt-0.5 block">{product.category_id}</span>
            )}
            {product.description && (
              <p className="text-xs text-text/60 mt-1 line-clamp-2">{product.description}</p>
            )}
          </div>
        </div>

        {showAddonIndicator && (
          <div className="mt-2 flex items-center gap-1 text-xs text-text/60">
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span>{product.addons.length} opção{product.addons.length > 1 ? 'es' : ''}</span>
            {product.addons.some(a => a.required) && (
              <span className="text-brand-orange">• Obrigatório</span>
            )}
          </div>
        )}

        {product.stock_enabled && product.stock_qty > 0 && product.stock_qty <= 5 && (
          <div className="mt-2 text-xs text-brand-orange flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Últimas {product.stock_qty} unidades
          </div>
        )}

        <div className="mt-3 flex items-center justify-between whitespace-nowrap gap-2">
          <span className="font-title text-lg text-text">{formatPrice(product.price_cents)}</span>

          {inCart ? (
            <button
              onClick={handleClick}
              className="bg-brand-orange text-white py-2 px-3 rounded-lg font-medium text-sm focus-visible-ring active:scale-[0.98] whitespace-nowrap"
              disabled={disabled}
            >
              +1
            </button>
          ) : (
            <button
              onClick={handleClick}
              className="bg-brand-orange text-white py-2 px-3 rounded-lg font-medium text-sm focus-visible-ring active:scale-[0.98] whitespace-nowrap"
              disabled={disabled}
            >
              {hasRequiredAddons ? '+ Opções' : '+ Adicionar'}
            </button>
          )}
        </div>
      </div>

      {/* Addons Modal */}
      {showAddons && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50" onClick={() => setShowAddons(false)}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-surface p-4 flex items-center justify-between">
              <h3 className="font-title text-lg text-text">{product.name}</h3>
              <button
                onClick={() => setShowAddons(false)}
                className="p-1 rounded-lg hover:bg-surface focus-visible-ring"
                aria-label="Fechar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4 space-y-6">
              {product.addons.map(addon => (
                <AddonGroup
                  key={addon.id}
                  addon={addon}
                />
              ))}

              <button
                onClick={() => {
                  // Add with default selections for required addons
                  const defaultAddons = product.addons
                    .filter(a => a.required)
                    .map(a => ({
                      addonId: a.id,
                      optionId: a.options.find(o => o.sort_order === 1)?.id || a.options[0].id,
                      quantity: 1,
                    }))
                  const item = {
                    productId: product.id,
                    quantity: 1,
                    unitPriceCents: product.price_cents,
                    addons: defaultAddons,
                  }
                  useCartStore.getState().addItem(item)
                  setShowAddons(false)
                }}
                className="w-full bg-brand-orange text-white py-3 rounded-xl font-medium focus-visible-ring"
              >
                Adicionar ao carrinho
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

// Helper component for addon groups
import type { ProductAddon } from '../types/api'

function AddonGroup({ addon }: { addon: ProductAddon }) {
  return (
    <div>
      <label className="block text-sm font-medium text-text mb-2 flex items-center gap-1">
        {addon.name}
        {addon.required && <span className="text-xs text-brand-orange">(obrigatório)</span>}
      </label>
      <div className="space-y-2">
        {addon.options.map(option => (
          <label key={option.id} className="flex items-center justify-between p-3 border border-surface rounded-lg cursor-pointer hover:bg-surface/50">
            <div>
              <span className="font-medium text-text">{option.name}</span>
              {option.price_cents > 0 && (
                <span className="ml-2 text-sm text-brand-orange">+{option.price_cents / 100}0</span>
              )}
            </div>
            <input
              type={addon.type === 'multiple' ? 'checkbox' : 'radio'}
              name={addon.id}
              value={option.id}
              className="w-4 h-4 text-brand-orange border-surface rounded focus:ring-brand-orange"
            />
          </label>
        ))}
      </div>
    </div>
  )
}