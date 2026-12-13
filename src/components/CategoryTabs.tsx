import { useRef, useEffect } from 'react'
import type { Category } from '../types/api'

interface CategoryTabsProps {
  categories: Category[]
  activeId: string
  onChange: (id: string) => void
}

export function CategoryTabs({ categories, activeId, onChange }: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (activeButtonRef.current && scrollRef.current) {
      const button = activeButtonRef.current
      const container = scrollRef.current
      const offsetLeft = button.offsetLeft
      const buttonWidth = button.offsetWidth
      const containerWidth = container.clientWidth

      // Center the active button
      const targetScroll = offsetLeft - (containerWidth - buttonWidth) / 2
      container.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' })
    }
  }, [activeId])

  const allCategories = [{ id: 'all', name: 'Todos', sort_order: 0 }, ...categories]

  return (
    <nav aria-label="Categorias do cardápio" className="relative">
      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 [&::-webkit-scrollbar]:hidden scrollbar-hide"
        role="tablist"
      >
        {allCategories.map((cat) => (
          <button
            key={cat.id}
            ref={activeId === cat.id ? activeButtonRef : null}
            role="tab"
            aria-selected={activeId === cat.id}
            onClick={() => onChange(cat.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors focus-visible-ring ${
              activeId === cat.id
                ? 'bg-brand-orange text-white shadow-sm'
                : 'bg-surface text-text/70 hover:bg-surface/80'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </nav>
  )
}