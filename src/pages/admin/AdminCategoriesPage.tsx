import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import type { Category } from '../../types/api'

export function AdminCategoriesPage() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  const { data: categories, isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => activeApi.getCategories(),
  })

  const createMutation = useMutation({
    mutationFn: (category: Omit<Category, 'id'>) => activeApi.createCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
      setIsModalOpen(false)
      setEditingCategory(null)
    },
  })

  const updateMutation = useMutation({
    mutationFn: (category: Category) => activeApi.updateCategory(category),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
      setIsModalOpen(false)
      setEditingCategory(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => activeApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
    },
  })

  const handleOpenCreate = () => {
    setEditingCategory(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category)
    setIsModalOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta categoria?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleReorder = (id: string, direction: 'up' | 'down') => {
    const idx = categories?.findIndex(c => c.id === id) || -1
    if (idx === -1) return

    const newOrder = [...(categories || [])]
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= newOrder.length) return

    ;[newOrder[idx], newOrder[targetIdx]] = [newOrder[targetIdx], newOrder[idx]]
    newOrder.forEach((cat, i) => {
      if (cat.sort_order !== i) {
        activeApi.updateCategory({ ...cat, sort_order: i })
      }
    })
    queryClient.invalidateQueries({ queryKey: ['adminCategories'] })
  }

  if (isLoading) return <AdminCategoriesSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-text">Categorias</h1>
          <p className="text-text/60">Organize o cardápio por categorias</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark transition-colors focus-visible-ring"
        >
          <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova categoria
        </button>
      </div>

      {categories && categories.length === 0 ? (
        <div className="bg-white rounded-xl border border-surface p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <h3 className="font-title text-lg text-text mb-1">Nenhuma categoria cadastrada</h3>
          <p className="text-text/60">Crie categorias para organizar seus produtos</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead className="bg-surface/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider w-8">Ordem</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Categoria</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text/60 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {categories?.map((category, index) => (
                  <tr key={category.id} className="hover:bg-surface/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleReorder(category.id, 'up')}
                          disabled={index === 0}
                          className="p-1 rounded hover:bg-surface text-text/60 disabled:opacity-30 disabled:cursor-not-allowed focus-visible-ring"
                          aria-label="Mover para cima"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        </button>
                        <span className="text-sm text-text/70 w-6 text-center">{index + 1}</span>
                        <button
                          onClick={() => handleReorder(category.id, 'down')}
                          disabled={index === (categories?.length || 1) - 1}
                          className="p-1 rounded hover:bg-surface text-text/60 disabled:opacity-30 disabled:cursor-not-allowed focus-visible-ring"
                          aria-label="Mover para baixo"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-text">{category.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        category.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {category.is_active ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(category)}
                          className="p-1.5 rounded-lg hover:bg-surface text-text/60 focus-visible-ring"
                          title="Editar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          disabled={deleteMutation.isPending}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 focus-visible-ring"
                          title="Excluir"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isModalOpen && (
        <CategoryModal
          category={editingCategory}
          onClose={() => {
            setIsModalOpen(false)
            setEditingCategory(null)
          }}
          onSubmit={(data: Omit<Category, 'id'>) => {
            if (editingCategory) {
              updateMutation.mutate({ ...data, id: editingCategory.id })
            } else {
              createMutation.mutate(data)
            }
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  )
}

interface CategoryModalProps {
  category: Category | null
  onClose: () => void
  onSubmit: (category: Omit<Category, 'id'>) => void
  isLoading: boolean
}

function CategoryModal({ category, onClose, onSubmit, isLoading }: CategoryModalProps) {
  const [formData, setFormData] = useState<Omit<Category, 'id'> & { id?: string }>({
    store_id: 'store-1',
    name: '',
    sort_order: 0,
    is_active: true,
  })

  if (category) {
    setFormData(category)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const { id, ...data } = formData
    onSubmit(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white rounded-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-surface flex items-center justify-between sticky top-0 bg-white">
          <h2 id="modal-title" className="font-title text-lg text-text">{category ? 'Editar categoria' : 'Nova categoria'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface text-text/60 focus-visible-ring" aria-label="Fechar">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Nome *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              placeholder="Ex: Hambúrgueres"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-brand-orange border-surface rounded focus-visible-ring"
            />
            <label htmlFor="is_active" className="text-sm text-text">Categoria ativa</label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 border border-surface rounded-lg text-text hover:bg-surface focus-visible-ring">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50">
              {isLoading ? 'Salvando...' : category ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminCategoriesSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="hover:bg-surface/30">
                  {[...Array(4)].map((_, j) => (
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