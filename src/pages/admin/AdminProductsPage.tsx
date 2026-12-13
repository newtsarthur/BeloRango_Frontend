import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import { formatPrice } from '../../utils/format'
import type { Product, Category } from '../../types/api'

export function AdminProductsPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: () => activeApi.getProducts(),
  })

  const { data: categories } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => activeApi.getCategories(),
  })

  const createMutation = useMutation({
    mutationFn: (product: Omit<Product, 'id'>) => activeApi.createProduct(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] })
      setIsModalOpen(false)
      setEditingProduct(null)
    },
  })

  const updateMutation = useMutation({
    mutationFn: (product: Product) => activeApi.updateProduct(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] })
      setIsModalOpen(false)
      setEditingProduct(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => activeApi.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] })
    },
  })

  const filteredProducts = products?.filter(p => {
    if (categoryFilter !== 'all' && p.category_id !== categoryFilter) return false
    if (search) {
      const term = search.toLowerCase()
      return p.name.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term)
    }
    return true
  }) || []

  const handleOpenCreate = () => {
    setEditingProduct(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      deleteMutation.mutate(id)
    }
  }

  if (productsLoading) return <AdminProductsSkeleton />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-title text-2xl text-text">Produtos</h1>
          <p className="text-text/60">Gerencie o cardápio da loja</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark transition-colors focus-visible-ring"
        >
          <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo produto
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-surface p-4 space-y-4">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por nome ou descrição..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="w-full sm:w-64 px-4 py-2 border border-surface rounded-lg bg-white focus-visible-ring"
        >
          <option value="all">Todas as categorias</option>
          {categories?.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-surface p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-surface mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="font-title text-lg text-text mb-1">Nenhum produto encontrado</h3>
          <p className="text-text/60">{search ? 'Tente alterar a busca' : 'Comece criando seu primeiro produto'}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead className="bg-surface/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Produto</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Categoria</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Preço</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Estoque</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text/60 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-surface/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-surface flex items-center justify-center overflow-hidden flex-shrink-0">
                          {product.image_thumb_url ? (
                            <img src={product.image_thumb_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <svg className="w-6 h-6 text-surface" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-text">{product.name}</p>
                          {product.description && <p className="text-sm text-text/60 line-clamp-1">{product.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-text/70">{categories?.find(c => c.id === product.category_id)?.name || '—'}</span>
                    </td>
                    <td className="px-4 py-3 font-title text-brand-orange">{formatPrice(product.price_cents)}</td>
                    <td className="px-4 py-3">
                      {product.stock_enabled ? (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          product.stock_qty === 0 ? 'bg-red-100 text-red-800' :
                          product.stock_qty <= product.stock_min ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {product.stock_qty === 0 ? 'Esgotado' : product.stock_qty <= product.stock_min ? 'Baixo' : 'OK'}
                          {' '}({product.stock_qty})
                        </span>
                      ) : (
                        <span className="text-sm text-text/50">Sem controle</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 rounded-lg hover:bg-surface text-text/60 focus-visible-ring"
                          title="Editar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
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

      {/* Product Modal */}
      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          categories={categories || []}
          onClose={() => {
            setIsModalOpen(false)
            setEditingProduct(null)
          }}
          onSubmit={(data: Omit<Product, 'id'>) => {
            if (editingProduct) {
              updateMutation.mutate({ ...data, id: editingProduct.id })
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

interface ProductModalProps {
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSubmit: (product: Omit<Product, 'id'>) => void
  isLoading: boolean
}

function ProductModal({ product, categories, onClose, onSubmit, isLoading }: ProductModalProps) {
  const [formData, setFormData] = useState<Omit<Product, 'id'> & { id?: string }>({
    store_id: 'store-1',
    category_id: categories[0]?.id || '',
    name: '',
    description: '',
    price_cents: 0,
    image_url: null,
    image_thumb_url: null,
    is_active: true,
    stock_enabled: true,
    stock_qty: 0,
    stock_min: 5,
    sort_order: 0,
    addons: [],
  })

  useState(() => {
    if (product) {
      setFormData(product)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const { id, ...data } = formData
    onSubmit(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-surface flex items-center justify-between sticky top-0 bg-white">
          <h2 id="modal-title" className="font-title text-lg text-text">{product ? 'Editar produto' : 'Novo produto'}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface text-text/60 focus-visible-ring" aria-label="Fechar">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Nome *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                placeholder="Ex: X-Burger Clássico"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Categoria *</label>
              <select
                value={formData.category_id}
                onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Preço (centavos) *</label>
              <input
                type="number"
                required
                min="0"
                step="1"
                value={formData.price_cents}
                onChange={e => setFormData({ ...formData, price_cents: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                placeholder="2500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Ordem</label>
              <input
                type="number"
                min="0"
                step="1"
                value={formData.sort_order}
                onChange={e => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Descrição</label>
            <textarea
              value={formData.description || ''}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              placeholder="Descrição do produto..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 pt-2 border-t border-surface">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-4 h-4 text-brand-orange border-surface rounded focus-visible-ring"
              />
              <label htmlFor="is_active" className="text-sm text-text">Ativo</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="stock_enabled"
                checked={formData.stock_enabled}
                onChange={e => setFormData({ ...formData, stock_enabled: e.target.checked })}
                className="w-4 h-4 text-brand-orange border-surface rounded focus-visible-ring"
              />
              <label htmlFor="stock_enabled" className="text-sm text-text">Controlar estoque</label>
            </div>
          </div>

          {formData.stock_enabled && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-text mb-1">Quantidade em estoque</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock_qty}
                  onChange={e => setFormData({ ...formData, stock_qty: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text mb-1">Estoque mínimo (alerta)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock_min}
                  onChange={e => setFormData({ ...formData, stock_min: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-surface">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 border border-surface rounded-lg text-text hover:bg-surface focus-visible-ring">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50">
              {isLoading ? 'Salvando...' : product ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminProductsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="bg-white rounded-xl border border-surface p-4">
        <div className="h-10 bg-surface rounded-lg" />
        <div className="h-10 bg-surface rounded-lg mt-4" />
      </div>
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="hover:bg-surface/30">
                  {[...Array(6)].map((_, j) => (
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