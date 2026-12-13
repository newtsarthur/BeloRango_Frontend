import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { activeApi } from '../../services/api'
import { formatPrice } from '../../utils/format'
import type { Store, Zone } from '../../types/api'

export function AdminStorePage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'general' | 'zones' | 'branding'>('general')
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false)
  const [editingZone, setEditingZone] = useState<Zone | null>(null)

  const { data: store, isLoading: storeLoading } = useQuery({
    queryKey: ['adminStore'],
    queryFn: () => activeApi.getStore(),
  })

  const { data: zones, isLoading: zonesLoading } = useQuery({
    queryKey: ['adminZones'],
    queryFn: () => activeApi.getZones(),
  })

  const updateStoreMutation = useMutation({
    mutationFn: (data: Partial<Store>) => activeApi.updateStore(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStore'] })
    },
  })

  const createZoneMutation = useMutation({
    mutationFn: (zone: Omit<Zone, 'id'>) => activeApi.createZone(zone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminZones'] })
      setIsZoneModalOpen(false)
      setEditingZone(null)
    },
  })

  const updateZoneMutation = useMutation({
    mutationFn: (zone: Zone) => activeApi.updateZone(zone),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminZones'] })
      setIsZoneModalOpen(false)
      setEditingZone(null)
    },
  })

  const deleteZoneMutation = useMutation({
    mutationFn: (id: string) => activeApi.deleteZone(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminZones'] })
    },
  })

  const handleOpenCreateZone = () => {
    setEditingZone(null)
    setIsZoneModalOpen(true)
  }

  const handleOpenEditZone = (zone: Zone) => {
    setEditingZone(zone)
    setIsZoneModalOpen(true)
  }

  const handleDeleteZone = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta zona de entrega?')) {
      deleteZoneMutation.mutate(id)
    }
  }

  if (storeLoading) return <AdminStoreSkeleton />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-title text-2xl text-text">Configurações da Loja</h1>
        <p className="text-text/60">Gerencie informações, entrega e identidade visual</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="border-b border-surface">
          <nav className="flex -mb-px" role="tablist">
            {[
              { id: 'general', label: 'Geral', icon: StoreIcon },
              { id: 'zones', label: 'Zonas de entrega', icon: ZoneIcon },
              { id: 'branding', label: 'Identidade visual', icon: BrandIcon },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-brand-orange text-brand-orange'
                    : 'border-transparent text-text/60 hover:text-text hover:bg-surface/50'
                }`}
              >
                <tab.icon className="w-5 h-5" aria-hidden="true" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* General Tab */}
        <div role="tabpanel" id="panel-general" aria-labelledby="tab-general" className="p-6" hidden={activeTab !== 'general'}>
          <GeneralSettingsForm store={store!} onSubmit={updateStoreMutation.mutate} isLoading={updateStoreMutation.isPending} />
        </div>

        {/* Zones Tab */}
        <div role="tabpanel" id="panel-zones" aria-labelledby="tab-zones" className="p-6" hidden={activeTab !== 'zones'}>
          <ZonesSection
            zones={zones || []}
            isLoading={zonesLoading}
            onOpenCreate={handleOpenCreateZone}
            onOpenEdit={handleOpenEditZone}
            onDelete={handleDeleteZone}
            createMutation={createZoneMutation}
            updateMutation={updateZoneMutation}
          />
        </div>

        {/* Branding Tab */}
        <div role="tabpanel" id="panel-branding" aria-labelledby="tab-branding" className="p-6" hidden={activeTab !== 'branding'}>
          <BrandingSettingsForm store={store!} onSubmit={updateStoreMutation.mutate} isLoading={updateStoreMutation.isPending} />
        </div>
      </div>

      {/* Zone Modal */}
      {isZoneModalOpen && (
        <ZoneModal
          zone={editingZone}
          onClose={() => {
            setIsZoneModalOpen(false)
            setEditingZone(null)
          }}
          onSubmit={(data: Omit<Zone, 'id'>) => {
            if (editingZone) {
              updateZoneMutation.mutate({ ...data, id: editingZone.id })
            } else {
              createZoneMutation.mutate(data)
            }
          }}
          isLoading={createZoneMutation.isPending || updateZoneMutation.isPending}
        />
      )}
    </div>
  )
}

function GeneralSettingsForm({ store, onSubmit, isLoading }: { store: Store; onSubmit: (data: Partial<Store>) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState<Partial<Store>>({
    name: store.name,
    description: store.description,
    phone: store.phone,
    address: store.address,
    is_open: store.is_open,
    pickup_enabled: store.pickup_enabled,
    pickup_min_order_cents: store.pickup_min_order_cents,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-title text-lg text-text mb-4">Informações básicas</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Nome da loja *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Telefone</label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              placeholder="(11) 99999-9999"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-text mb-1">Endereço</label>
          <input
            type="text"
            value={formData.address || ''}
            onChange={e => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
            placeholder="Rua das Flores, 123 — Centro, São Paulo/SP"
          />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-text mb-1">Descrição</label>
          <textarea
            value={formData.description || ''}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
            placeholder="Descrição da loja para o cardápio..."
          />
        </div>
      </div>

      <div className="pt-4 border-t border-surface">
        <h2 className="font-title text-lg text-text mb-4">Funcionamento</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text">Loja aberta</p>
              <p className="text-sm text-text/60">Permitir novos pedidos</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_open}
                onChange={e => setFormData({ ...formData, is_open: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface peer-focus-visible-ring peer-checked:bg-brand-orange peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all rounded-full" />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-text">Retirada no local</p>
              <p className="text-sm text-text/60">Permitir que clientes retirem na loja</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.pickup_enabled}
                onChange={e => setFormData({ ...formData, pickup_enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface peer-focus-visible-ring peer-checked:bg-brand-orange peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all rounded-full" />
            </label>
          </div>
          {formData.pickup_enabled && (
            <div>
              <label className="block text-sm font-medium text-text mb-1">Pedido mínimo para retirada</label>
              <input
                type="number"
                min="0"
                step="50"
                value={formData.pickup_min_order_cents || 0}
                onChange={e => setFormData({ ...formData, pickup_min_order_cents: parseInt(e.target.value) || 0 })}
                className="w-full sm:w-64 px-3 py-2 border border-surface rounded-lg focus-visible-ring"
              />
              <p className="text-sm text-text/60 mt-1">Valor em centavos (ex: 1500 = R$ 15,00)</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-surface">
        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50">
          {isLoading ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  )
}

function ZonesSection({
  zones,
  isLoading,
  onOpenCreate,
  onOpenEdit,
  onDelete,
  createMutation,
  updateMutation,
}: {
  zones: Zone[]
  isLoading: boolean
  onOpenCreate: () => void
  onOpenEdit: (zone: Zone) => void
  onDelete: (id: string) => void
  createMutation: { isPending: boolean }
  updateMutation: { isPending: boolean }
}) {
  if (isLoading) return <ZonesSkeleton />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-title text-lg text-text">Zonas de entrega</h2>
        <button
          onClick={onOpenCreate}
          className="px-3 py-2 bg-brand-orange text-white rounded-lg text-sm font-medium hover:bg-brand-orange-dark transition-colors focus-visible-ring"
        >
          <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova zona
        </button>
      </div>

      {zones.length === 0 ? (
        <div className="bg-surface/50 rounded-xl p-8 text-center">
          <svg className="w-12 h-12 mx-auto text-surface mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <h3 className="font-title text-lg text-text mb-1">Nenhuma zona de entrega</h3>
          <p className="text-text/60 mb-4">Crie zonas para definir áreas e taxas de entrega</p>
          <button onClick={onOpenCreate} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring">
            Criar primeira zona
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead className="bg-surface/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Zona</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Taxa de entrega</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Pedido mínimo</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text/60 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text/60 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface">
                {zones.map(zone => (
                  <tr key={zone.id} className="hover:bg-surface/30">
                    <td className="px-4 py-3 font-medium text-text">{zone.name}</td>
                    <td className="px-4 py-3 font-title text-brand-orange">{formatPrice(zone.fee_cents)}</td>
                    <td className="px-4 py-3 text-text/70">{formatPrice(zone.min_order_cents)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        zone.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {zone.is_active ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onOpenEdit(zone)}
                          className="p-1.5 rounded-lg hover:bg-surface text-text/60 focus-visible-ring"
                          title="Editar"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => onDelete(zone.id)}
                          disabled={createMutation.isPending || updateMutation.isPending}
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
    </div>
  )
}

function BrandingSettingsForm({ store, onSubmit, isLoading }: { store: Store; onSubmit: (data: Partial<Store>) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState<Partial<Store>>({
    primary_color: store.primary_color,
    logo_url: store.logo_url,
    cover_url: store.cover_url,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-title text-lg text-text mb-4">Identidade visual</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Cor principal</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.primary_color || '#FF6B00'}
                onChange={e => setFormData({ ...formData, primary_color: e.target.value })}
                className="w-12 h-12 rounded-lg border border-surface cursor-pointer"
              />
              <input
                type="text"
                value={formData.primary_color || '#FF6B00'}
                onChange={e => setFormData({ ...formData, primary_color: e.target.value })}
                className="flex-1 px-3 py-2 border border-surface rounded-lg focus-visible-ring font-mono text-sm"
                placeholder="#FF6B00"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-surface">
        <h2 className="font-title text-lg text-text mb-4">Imagens</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Logo da loja</label>
            <div className="border-2 border-dashed border-surface rounded-xl p-6 text-center">
              {formData.logo_url ? (
                <img src={formData.logo_url} alt="Logo" className="max-h-20 mx-auto mb-2" />
              ) : (
                <svg className="w-12 h-12 mx-auto text-surface mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
              <p className="text-sm text-text/60">Clique ou arraste para fazer upload</p>
              <input type="file" accept="image/*" className="hidden" id="logo-upload" />
              <button type="button" onClick={() => document.getElementById('logo-upload')?.click()} className="mt-2 text-sm text-brand-orange hover:underline">Selecionar arquivo</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Imagem de capa</label>
            <div className="border-2 border-dashed border-surface rounded-xl p-6 text-center">
              {formData.cover_url ? (
                <img src={formData.cover_url} alt="Capa" className="max-h-20 mx-auto mb-2" />
              ) : (
                <svg className="w-12 h-12 mx-auto text-surface mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
              <p className="text-sm text-text/60">Clique ou arraste para fazer upload</p>
              <input type="file" accept="image/*" className="hidden" id="cover-upload" />
              <button type="button" onClick={() => document.getElementById('cover-upload')?.click()} className="mt-2 text-sm text-brand-orange hover:underline">Selecionar arquivo</button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-surface">
        <button type="submit" disabled={isLoading} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50">
          {isLoading ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>
    </form>
  )
}

function ZoneModal({ zone, onClose, onSubmit, isLoading }: { zone: Zone | null; onClose: () => void; onSubmit: (zone: Omit<Zone, 'id'>) => void; isLoading: boolean }) {
  const [formData, setFormData] = useState<Omit<Zone, 'id'> & { id?: string }>({
    store_id: 'store-1',
    name: '',
    fee_cents: 0,
    min_order_cents: 0,
    is_active: true,
  })

  if (zone) {
    setFormData(zone)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const { id, ...data } = formData
    onSubmit(data)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="zone-modal-title">
      <div className="bg-white rounded-xl max-w-md w-full" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-surface flex items-center justify-between sticky top-0 bg-white">
          <h2 id="zone-modal-title" className="font-title text-lg text-text">{zone ? 'Editar zona' : 'Nova zona'}</h2>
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
              placeholder="Ex: Centro"
              autoFocus
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Taxa de entrega (centavos) *</label>
              <input
                type="number"
                required
                min="0"
                step="50"
                value={formData.fee_cents}
                onChange={e => setFormData({ ...formData, fee_cents: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                placeholder="500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Pedido mínimo (centavos) *</label>
              <input
                type="number"
                required
                min="0"
                step="50"
                value={formData.min_order_cents}
                onChange={e => setFormData({ ...formData, min_order_cents: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-surface rounded-lg focus-visible-ring"
                placeholder="2000"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="zone_is_active"
              checked={formData.is_active}
              onChange={e => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-brand-orange border-surface rounded focus-visible-ring"
            />
            <label htmlFor="zone_is_active" className="text-sm text-text">Zona ativa</label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 border border-surface rounded-lg text-text hover:bg-surface focus-visible-ring">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-brand-orange text-white rounded-lg font-medium hover:bg-brand-orange-dark focus-visible-ring disabled:opacity-50">
              {isLoading ? 'Salvando...' : zone ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminStoreSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-surface rounded w-1/4" />
      <div className="bg-white rounded-xl border border-surface p-6">
        <div className="h-8 bg-surface rounded w-1/3 mb-4" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 bg-surface rounded" />
          ))}
        </div>
      </div>
    </div>
  )
}

function ZonesSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-6 bg-surface rounded w-1/4" />
        <div className="h-10 bg-surface rounded w-24" />
      </div>
      <div className="bg-white rounded-xl border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody>
              {[...Array(3)].map((_, i) => (
                <tr key={i}>
                  {[...Array(5)].map((_, j) => (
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

function StoreIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12" /></svg>
}
function ZoneIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
}
function BrandIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
}