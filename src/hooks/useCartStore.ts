import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem } from '../utils/storage'
import { loadCart, saveCart, clearCart as clearCartStorage } from '../utils/storage'

interface CartState {
  items: CartItem[]
  storeSlug: string | null
  hydrated: boolean

  // Actions
  hydrate: (slug: string) => void
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clear: () => void
  setStoreSlug: (slug: string) => void

  // Computed
  totalItems: number
  subtotalCents: number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      storeSlug: null,
      hydrated: false,

      hydrate: (slug: string) => {
        const stored = loadCart(slug)
        if (stored) {
          set({ items: stored.items, storeSlug: slug, hydrated: true })
        } else {
          set({ items: [], storeSlug: slug, hydrated: true })
        }
      },

      addItem: (item) => {
        const { items, storeSlug } = get()
        const existingIdx = items.findIndex(i => i.productId === item.productId)

        let newItems: CartItem[]
        if (existingIdx >= 0) {
          newItems = items.map((i, idx) =>
            idx === existingIdx ? { ...i, quantity: i.quantity + (item.quantity || 1) } : i
          )
        } else {
          newItems = [...items, { ...item, quantity: item.quantity || 1 }]
        }

        set({ items: newItems })
        if (storeSlug) saveCart(storeSlug, newItems)
      },

      updateQuantity: (productId: string, quantity: number) => {
        const { items, storeSlug } = get()
        let newItems: CartItem[]
        if (quantity <= 0) {
          newItems = items.filter(i => i.productId !== productId)
        } else {
          newItems = items.map(i => (i.productId === productId ? { ...i, quantity } : i))
        }
        set({ items: newItems })
        if (storeSlug) saveCart(storeSlug, newItems)
      },

      removeItem: (productId: string) => {
        const { items, storeSlug } = get()
        const newItems = items.filter(i => i.productId !== productId)
        set({ items: newItems })
        if (storeSlug) saveCart(storeSlug, newItems)
      },

      clear: () => {
        const { storeSlug } = get()
        set({ items: [] })
        if (storeSlug) clearCartStorage(storeSlug)
      },

      setStoreSlug: (slug: string) => {
        const { storeSlug: currentSlug } = get()
        if (currentSlug !== slug) {
          const stored = loadCart(slug)
          set({ storeSlug: slug, items: stored?.items || [], hydrated: true })
        }
      },

      get totalItems() {
        return get().items.reduce((sum, i) => sum + i.quantity, 0)
      },

      get subtotalCents() {
        return get().items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0)
      },
    }),
    {
      name: 'belorango:cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, storeSlug: state.storeSlug }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true
      },
    }
  )
)