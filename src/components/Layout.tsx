import { Outlet, Link, useLocation } from 'react-router-dom'
import { useCartStore } from '../hooks/useCartStore'
import { formatPrice } from '../utils/format'

export function Layout() {
  const location = useLocation()
  const { totalItems, subtotalCents } = useCartStore()
  const slug = location.pathname.split('/')[1]

  const isCartPage = location.pathname.includes('/carrinho')
  const isTrackingPage = location.pathname.includes('/pedido/')

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-surface shadow-sm">
        <div className="max-w-md mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <Link to={`/${slug}`} className="flex items-center gap-2 focus-visible-ring rounded">
              <span className="font-title text-xl text-brand-orange">Belo Rango</span>
            </Link>

            {!isCartPage && !isTrackingPage && (
              <Link
                to={`/${slug}/carrinho`}
                className="relative flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface text-text focus-visible-ring"
                aria-label={`Carrinho: ${totalItems} itens, ${formatPrice(subtotalCents)}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2v-5" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 19a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-5 bg-brand-orange text-white text-xs font-medium rounded-full flex items-center justify-center px-1.5">
                    {totalItems > 99 ? '99+' : totalItems}
                  </span>
                )}
                <span className="font-medium text-sm">{formatPrice(subtotalCents)}</span>
              </Link>
            )}

            {isCartPage && (
              <Link to={`/${slug}`} className="text-sm text-brand-orange hover:underline focus-visible-ring rounded px-2 py-1">
                Continuar comprando
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-4 pb-24">
        <Outlet />
      </main>

      {/* Sticky cart footer on menu page */}
      {!isCartPage && !isTrackingPage && totalItems > 0 && (
        <footer className="fixed bottom-0 left-0 right-0 max-w-md mx-auto px-4 pb-4 z-30">
          <Link
            to={`/${slug}/carrinho`}
            className="block bg-brand-orange text-white py-3 px-4 rounded-xl text-center font-medium shadow-lg focus-visible-ring transition-transform active:scale-[0.98]"
          >
            Ver carrinho — {formatPrice(subtotalCents)}
          </Link>
        </footer>
      )}
    </div>
  )
}