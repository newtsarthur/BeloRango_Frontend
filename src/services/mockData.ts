/** Mock data for development — matches API contract */

import type {
  Category,
  Product,
  ProductAddon,
  ProductAddonOption,
  Zone,
  Store,
  MenuResponse,
  OrderStatus,
} from '../types/api';

export const mockStore: Store = {
  id: 'store-1',
  slug: 'belorango',
  name: 'Belo Rango',
  description: 'Os melhores lanches da cidade, feitos com carinho.',
  phone: '(11) 99999-9999',
  address: 'Rua das Flores, 123 — Centro, São Paulo/SP',
  logo_url: null,
  cover_url: null,
  primary_color: '#FF6B00',
  is_open: true,
  pickup_enabled: true,
  pickup_min_order_cents: 1500,
};

export const mockCategories: Category[] = [
  { id: 'cat-1', store_id: 'store-1', name: 'Hambúrgueres', sort_order: 1, is_active: true },
  { id: 'cat-2', store_id: 'store-1', name: 'Porções', sort_order: 2, is_active: true },
  { id: 'cat-3', store_id: 'store-1', name: 'Bebidas', sort_order: 3, is_active: true },
  { id: 'cat-4', store_id: 'store-1', name: 'Sobremesas', sort_order: 4, is_active: true },
];

const addonOptionsBacon: ProductAddonOption[] = [
  { id: 'opt-1', addon_id: 'addon-1', name: 'Sim', price_cents: 500, sort_order: 1 },
  { id: 'opt-2', addon_id: 'addon-1', name: 'Não', price_cents: 0, sort_order: 2 },
];

const addonOptionsCheese: ProductAddonOption[] = [
  { id: 'opt-3', addon_id: 'addon-2', name: 'Cheddar', price_cents: 300, sort_order: 1 },
  { id: 'opt-4', addon_id: 'addon-2', name: 'Mussarela', price_cents: 200, sort_order: 2 },
  { id: 'opt-5', addon_id: 'addon-2', name: 'Sem queijo', price_cents: 0, sort_order: 3 },
];

const addonOptionsDrink: ProductAddonOption[] = [
  { id: 'opt-6', addon_id: 'addon-3', name: 'Coca-Cola 350ml', price_cents: 600, sort_order: 1 },
  { id: 'opt-7', addon_id: 'addon-3', name: 'Guaraná 350ml', price_cents: 500, sort_order: 2 },
  { id: 'opt-8', addon_id: 'addon-3', name: 'Suco de Laranja 300ml', price_cents: 700, sort_order: 3 },
  { id: 'opt-9', addon_id: 'addon-3', name: 'Sem bebida', price_cents: 0, sort_order: 4 },
];

const addonOptionsFries: ProductAddonOption[] = [
  { id: 'opt-10', addon_id: 'addon-4', name: 'Batata Pequena', price_cents: 800, sort_order: 1 },
  { id: 'opt-11', addon_id: 'addon-4', name: 'Batata Grande', price_cents: 1200, sort_order: 2 },
  { id: 'opt-12', addon_id: 'addon-4', name: 'Sem batata', price_cents: 0, sort_order: 3 },
];

export const mockAddons: ProductAddon[] = [
  {
    id: 'addon-1',
    product_id: 'prod-1',
    name: 'Bacon',
    type: 'single',
    required: false,
    min_select: 0,
    max_select: 1,
    options: addonOptionsBacon,
  },
  {
    id: 'addon-2',
    product_id: 'prod-1',
    name: 'Queijo',
    type: 'single',
    required: true,
    min_select: 1,
    max_select: 1,
    options: addonOptionsCheese,
  },
  {
    id: 'addon-3',
    product_id: 'prod-2',
    name: 'Bebida',
    type: 'single',
    required: false,
    min_select: 0,
    max_select: 1,
    options: addonOptionsDrink,
  },
  {
    id: 'addon-4',
    product_id: 'prod-2',
    name: 'Acompanhamento',
    type: 'single',
    required: false,
    min_select: 0,
    max_select: 1,
    options: addonOptionsFries,
  },
];

export const mockProducts: Product[] = [
  {
    id: 'prod-1',
    store_id: 'store-1',
    category_id: 'cat-1',
    name: 'X-Burger Clássico',
    description: 'Pão, hambúrguer 150g, queijo, alface, tomate e molho especial.',
    price_cents: 2500,
    image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 50,
    stock_min: 5,
    sort_order: 1,
    addons: mockAddons.filter(a => a.product_id === 'prod-1'),
  },
  {
    id: 'prod-2',
    store_id: 'store-1',
    category_id: 'cat-1',
    name: 'X-Bacon Duplo',
    description: 'Pão, 2 hambúrgueres 150g, bacon, queijo, alface, tomate e molho especial.',
    price_cents: 3500,
    image_url: 'https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 30,
    stock_min: 3,
    sort_order: 2,
    addons: mockAddons.filter(a => a.product_id === 'prod-2'),
  },
  {
    id: 'prod-3',
    store_id: 'store-1',
    category_id: 'cat-1',
    name: 'X-Veggie',
    description: 'Pão integral, hambúrguer de grão-de-bico, queijo, alface, tomate e molho de iogurte.',
    price_cents: 2800,
    image_url: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 0,
    stock_min: 2,
    sort_order: 3,
    addons: [],
  },
  {
    id: 'prod-4',
    store_id: 'store-1',
    category_id: 'cat-2',
    name: 'Batata Frita',
    description: 'Porção de batata frita crocante.',
    price_cents: 1500,
    image_url: 'https://images.unsplash.com/photo-1573080491-4d5c6c15f653?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1573080491-4d5c6c15f653?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 100,
    stock_min: 10,
    sort_order: 1,
    addons: [],
  },
  {
    id: 'prod-5',
    store_id: 'store-1',
    category_id: 'cat-2',
    name: 'Onion Rings',
    description: 'Anéis de cebola empanados.',
    price_cents: 1800,
    image_url: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=320&q=80',
    is_active: true,
    stock_enabled: false,
    stock_qty: 0,
    stock_min: 0,
    sort_order: 2,
    addons: [],
  },
  {
    id: 'prod-6',
    store_id: 'store-1',
    category_id: 'cat-3',
    name: 'Refrigerante Lata',
    description: 'Coca-Cola, Guaraná ou Fanta (350ml).',
    price_cents: 600,
    image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 200,
    stock_min: 20,
    sort_order: 1,
    addons: [],
  },
  {
    id: 'prod-7',
    store_id: 'store-1',
    category_id: 'cat-3',
    name: 'Suco Natural',
    description: 'Laranja, Maracujá ou Manga (300ml).',
    price_cents: 800,
    image_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 50,
    stock_min: 5,
    sort_order: 2,
    addons: [],
  },
  {
    id: 'prod-8',
    store_id: 'store-1',
    category_id: 'cat-4',
    name: 'Brownie com Sorvete',
    description: 'Brownie de chocolate quente com bola de sorvete de creme.',
    price_cents: 1200,
    image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80',
    image_thumb_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=320&q=80',
    is_active: true,
    stock_enabled: true,
    stock_qty: 20,
    stock_min: 2,
    sort_order: 1,
    addons: [],
  },
];

export const mockZones: Zone[] = [
  { id: 'zone-1', store_id: 'store-1', name: 'Centro', fee_cents: 500, min_order_cents: 2000, is_active: true },
  { id: 'zone-2', store_id: 'store-1', name: 'Vila Madalena', fee_cents: 800, min_order_cents: 2500, is_active: true },
  { id: 'zone-3', store_id: 'store-1', name: 'Pinheiros', fee_cents: 1000, min_order_cents: 3000, is_active: true },
  { id: 'zone-4', store_id: 'store-1', name: 'Jardins', fee_cents: 1200, min_order_cents: 3500, is_active: true },
];

export const mockMenuResponse: MenuResponse = {
  store: mockStore,
  categories: mockCategories,
  products: mockProducts,
  zones: mockZones,
};

export const orderStatuses: OrderStatus[] = [
  'novo',
  'aceito',
  'preparando',
  'pronto',
  'em_rota',
  'entregue',
  'cancelado',
];

export const statusLabels: Record<OrderStatus, string> = {
  novo: 'Novo',
  aceito: 'Aceito',
  preparando: 'Preparando',
  pronto: 'Pronto',
  em_rota: 'Em rota',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export const statusColors: Record<OrderStatus, string> = {
  novo: 'bg-blue-100 text-blue-800',
  aceito: 'bg-indigo-100 text-indigo-800',
  preparando: 'bg-yellow-100 text-yellow-800',
  pronto: 'bg-green-100 text-green-800',
  em_rota: 'bg-purple-100 text-purple-800',
  entregue: 'bg-gray-100 text-gray-800',
  cancelado: 'bg-red-100 text-red-800',
};