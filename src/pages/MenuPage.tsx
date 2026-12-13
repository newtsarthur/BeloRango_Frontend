import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { activeApi } from '../services/api'
import { useCartStore } from '../hooks/useCartStore'
import { getRecommendedProducts } from '../utils/storage'
import { ProductCard } from '../components/ProductCard'
import { CategoryTabs } from '../components/CategoryTabs'
import { SkeletonProductCard } from '../components/SkeletonProductCard'
import type { Product } from '../types/api'

export function MenuPage() {
  const { slug } = useParams<{ slug: string }>()
  const { hydrate, setStoreSlug, items } = useCartStore()
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all')
  const [recommendedIds, setRecommendedIds] = useState<string[]>([])

  const { data: menu, isLoading, error } = useQuery({
    queryKey: ['menu', slug],
    queryFn: () => activeApi.getMenu(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 10, // 10 minutes
  })

  useEffect(() => {
    if (slug) {
      hydrate(slug)
      setStoreSlug(slug)
      const recommended = getRecommendedProducts(slug, menu?.products || [])
      setRecommendedIds(recommended)
    }
  }, [slug, hydrate, setStoreSlug, menu?.products])

  useEffect(() => {
    if (menu?.categories.length && activeCategoryId === 'all') {
      setActiveCategoryId(menu.categories[0].id)
    }
  }, [menu?.categories, activeCategoryId])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-surface rounded-lg animate-pulse w-3/4" />
        <div className="h-10 bg-surface rounded-lg animate-pulse" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(6)].map((_, i) => <SkeletonProductCard key={i} />)}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h2 className="text-lg font-medium text-text mb-2">Não foi possível carregar o cardápio</h2>
        <p className="text-sm text-text/60 mb-4">Verifique sua conexão e tente novamente.</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-brand-orange text-white rounded-lg focus-visible-ring"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!menu) return null

  const { store, categories, products } = menu

  const filteredProducts = activeCategoryId === 'all'
    ? products
    : products.filter(p => p.category_id === activeCategoryId)

  const activeProducts = filteredProducts.filter(p => p.is_active)
  const inactiveProducts = filteredProducts.filter(p => !p.is_active)

  const handleAddToCart = (product: Product) => {
    const cartItem = {
      productId: product.id,
      quantity: 1,
      unitPriceCents: product.price_cents,
      addons: [] as { addonId: string; optionId: string; quantity: number }[],
    }
    useCartStore.getState().addItem(cartItem)
    if (slug) recordProductClick(slug, product.id, product.category_id)
  }

  const isInCart = (productId: string) => items.some(i => i.productId === productId)

  return (
    <div className="space-y-6">
      {/* Store Header */}
      <div className="relative">
        {store.cover_url ? (
          <img
            src={store.cover_url}
            alt=""
            className="w-full h-40 object-cover rounded-xl"
            width="360"
            height="160"
            loading="eager"
          />
        ) : (
          <div className="w-full h-40 bg-gradient-to-r from-brand-orange to-brand-orange-dark rounded-xl" />
        )}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent rounded-b-xl">
          <h1 className="font-title text-xl text-white">{store.name}</h1>
          {store.description && (
            <p className="text-white/90 text-sm mt-1 line-clamp-2">{store.description}</p>
          )}
        </div>
      </div>

      {/* Recommended Section */}
      {recommendedIds.length > 0 && activeCategoryId === 'all' && (
        <section aria-labelledby="recommended-heading">
          <h2 id="recommended-heading" className="font-title text-lg text-text mb-3 flex items-center gap-2">
            <span className="text-brand-orange">✨</span>
            Recomendados para você
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {recommendedIds
              .map(id => products.find(p => p.id === id))
              .filter((p): p is Product => !!p && p.is_active)
              .map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  inCart={isInCart(product.id)}
                  showCategory={true}
                />
              ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <CategoryTabs
        categories={categories}
        activeId={activeCategoryId}
        onChange={setActiveCategoryId}
      />

      {/* Products Grid */}
      <section aria-labelledby="products-heading">
        <h2 id="products-heading" className="sr-only">Produtos</h2>

        {activeProducts.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-12 h-12 mx-auto text-surface mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-text/60">Nenhum produto nesta categoria</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2" role="list">
            {activeProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                inCart={isInCart(product.id)}
                showCategory={categories.length > 1}
              />
            ))}
          </div>
        )}

        {inactiveProducts.length > 0 && (
          <details className="mt-6 group">
            <summary className="flex items-center gap-2 text-sm text-text/50 cursor-pointer focus-visible-ring rounded px-2 py-1">
              <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Produtos indisponíveis ({inactiveProducts.length})
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {inactiveProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={() => {}}
                  inCart={false}
                  disabled
                  showCategory={categories.length > 1}
                />
              ))}
            </div>
          </details>
        )}
      </section>

      {/* Analytics view tracking */}
      <div
        style={{ display: 'none' }}
        data-analytics-view={JSON.stringify(
          activeProducts.map(p => ({
            product_id: p.id,
            category_id: p.category_id,
            store_slug: slug,
          }))
        )}
      />
    </div>
  )
}

function recordProductClick(slug: string, productId: string, categoryId: string) {
  // Import dynamically to avoid circular deps
  import('../utils/storage').then(({ recordProductClick }) => {
    recordProductClick(slug, productId, categoryId)
  })
}