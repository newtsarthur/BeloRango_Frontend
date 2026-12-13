/** Mock API service — swap to real fetch when VITE_USE_MOCKS=false */

import type {
  MenuResponse,
  QuoteRequest,
  QuoteResponse,
  OrderRequest,
  OrderResponse,
  OrderStatus,
  AnalyticsEvent,
  AdminOrder,
  DashboardMetrics,
  StockAlert,
  AIInsight,
  UploadSignResponse,
  Category,
  Product,
  Zone,
  Store,
} from '../types/api';
import { mockMenuResponse, mockZones, mockProducts, mockCategories, mockStore } from './mockData';

const DELAY = 300;
const STORAGE_KEY = 'belorango:mock:orders';

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getStoredOrders(): OrderResponse[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveOrders(orders: OrderResponse[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function generateToken(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function calculateQuote(req: QuoteRequest): QuoteResponse {
  const store = mockStore;
  let subtotal = 0;

  for (const item of req.items) {
    const product = mockProducts.find(p => p.id === item.product_id);
    if (!product) continue;
    subtotal += item.unit_price_cents * item.quantity;
    for (const addon of item.addons) {
      const pa = product.addons.find(a => a.id === addon.addon_id);
      if (pa) {
        const opt = pa.options.find(o => o.id === addon.option_id);
        if (opt) subtotal += opt.price_cents * item.quantity;
      }
    }
  }

  let deliveryFee = 0;
  let minOrder = store.pickup_min_order_cents;

  if (req.type === 'delivery' && req.zone_id) {
    const zone = mockZones.find(z => z.id === req.zone_id);
    if (zone) {
      deliveryFee = zone.fee_cents;
      minOrder = zone.min_order_cents;
    }
  }

  return {
    subtotal_cents: subtotal,
    delivery_fee_cents: deliveryFee,
    total_cents: subtotal + deliveryFee,
    min_order_cents: minOrder,
    meets_minimum: subtotal >= minOrder,
  };
}

export const mockApi = {
  async getMenu(slug: string): Promise<MenuResponse> {
    await delay(DELAY);
    if (slug !== mockStore.slug) {
      throw new Error('Loja não encontrada');
    }
    return mockMenuResponse;
  },

  async getQuote(req: QuoteRequest): Promise<QuoteResponse> {
    await delay(DELAY);
    return calculateQuote(req);
  },

  async createOrder(req: OrderRequest): Promise<OrderResponse> {
    await delay(DELAY);
    const quote = calculateQuote({ store_id: req.store_id, items: req.items, type: req.type, zone_id: req.zone_id });

    if (!quote.meets_minimum) {
      throw new Error(`Pedido mínimo de R$ ${(quote.min_order_cents / 100).toFixed(2)}`);
    }

    const orders = getStoredOrders();
    const token = generateToken();
    const now = new Date().toISOString();

    const itemsDetail = req.items.map(item => {
      const product = mockProducts.find(p => p.id === item.product_id)!;
      return {
        product_id: item.product_id,
        product_name: product.name,
        quantity: item.quantity,
        unit_price_cents: item.unit_price_cents,
        addons: item.addons.map(a => {
          const pa = product.addons.find(ad => ad.id === a.addon_id)!;
          const opt = pa.options.find(o => o.id === a.option_id)!;
          return {
            addon_name: pa.name,
            option_name: opt.name,
            price_cents: opt.price_cents,
            quantity: a.quantity,
          };
        }),
      };
    });

    const order: OrderResponse = {
      id: `order-${Date.now()}`,
      token,
      status: 'novo',
      created_at: now,
      estimated_ready_at: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
      items: itemsDetail,
      subtotal_cents: quote.subtotal_cents,
      delivery_fee_cents: quote.delivery_fee_cents,
      total_cents: quote.total_cents,
      type: req.type,
      address: req.address,
      neighborhood: req.neighborhood,
      customer_name: req.customer_name,
      customer_phone: req.customer_phone,
    };

    orders.unshift(order);
    saveOrders(orders);
    return order;
  },

  async trackOrder(token: string): Promise<OrderResponse> {
    await delay(DELAY);
    const orders = getStoredOrders();
    const order = orders.find(o => o.token === token);
    if (!order) throw new Error('Pedido não encontrado');

    // Auto-advance status for demo
    const statusOrder: OrderStatus[] = ['novo', 'aceito', 'preparando', 'pronto', 'em_rota', 'entregue'];
    const currentIdx = statusOrder.indexOf(order.status);
    const elapsed = (Date.now() - new Date(order.created_at).getTime()) / 1000 / 60; // minutes
    const targetIdx = Math.min(currentIdx + Math.floor(elapsed / 2), statusOrder.length - 1);

    if (targetIdx > currentIdx && order.status !== 'entregue' && order.status !== 'cancelado') {
      order.status = statusOrder[targetIdx];
      saveOrders(orders);
    }

    return order;
  },

  async sendAnalytics(events: AnalyticsEvent[]): Promise<void> {
    await delay(50);
    console.log('[Analytics]', events);
  },

  // Admin mocks
  async getAdminOrders(): Promise<AdminOrder[]> {
    await delay(DELAY);
    const orders = getStoredOrders();
    return orders.map(o => ({
      id: o.id,
      token: o.token,
      status: o.status,
      created_at: o.created_at,
      type: o.type,
      customer_name: o.customer_name,
      customer_phone: o.customer_phone,
      total_cents: o.total_cents,
      items_count: o.items.reduce((sum, i) => sum + i.quantity, 0),
    }));
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    await delay(DELAY);
    const orders = getStoredOrders();
    const order = orders.find(o => o.id === id);
    if (order) {
      order.status = status;
      saveOrders(orders);
    }
  },

  async getDashboard(): Promise<DashboardMetrics> {
    await delay(DELAY);
    const orders = getStoredOrders();
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthOrders = orders.filter(o => new Date(o.created_at) >= monthStart);
    const revenue = monthOrders.reduce((sum, o) => sum + o.total_cents, 0);

    return {
      revenue_month_cents: revenue,
      orders_count: monthOrders.length,
      avg_ticket_cents: monthOrders.length ? Math.round(revenue / monthOrders.length) : 0,
      conversion_rate: 0.12,
      active_carts: Math.floor(Math.random() * 5),
      abandoned_carts: Math.floor(Math.random() * 10),
    };
  },

  async getStockAlerts(): Promise<StockAlert[]> {
    await delay(DELAY);
    return mockProducts
      .filter(p => p.stock_enabled && p.stock_qty <= p.stock_min)
      .map(p => ({
        product_id: p.id,
        product_name: p.name,
        current_qty: p.stock_qty,
        min_qty: p.stock_min,
      }));
  },

  async getAIInsights(): Promise<AIInsight[]> {
    await delay(DELAY);
    return [
      {
        title: 'Combo X-Burger + Batata',
        description: 'X-Burger Clássico é o mais visto mas Batata Frita tem baixa conversão. Criar combo aumenta ticket médio.',
        priority: 'high',
        action: 'Criar combo "Clássico + Batata" por R$ 36,90',
      },
      {
        title: 'Repor X-Veggie',
        description: 'Produto esgotado há 3 dias. Teve 47 visualizações na última semana.',
        priority: 'high',
        action: 'Repor estoque urgente — item campeão de visualização',
      },
      {
        title: 'Carrinhos abandonados no fim de semana',
        description: '12 carrinhos abandonados sábado/domingo. Maioria no bairro Vila Madalena.',
        priority: 'medium',
        action: 'Enviar cupom 10% off para WhatsApp de quem abandonou',
      },
    ];
  },

  async signUpload(filename: string, _contentType: string): Promise<UploadSignResponse> {
    await delay(DELAY);
    const ext = filename.split('.').pop() || 'webp';
    const path = `uploads/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
    return {
      upload_url: `https://mock-storage.example.com/${path}`,
      file_path: path,
      public_url: `https://cdn.example.com/${path}`,
      expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
    };
  },

  // Admin - Categories
  async getCategories(): Promise<Category[]> {
    await delay(DELAY);
    return mockCategories;
  },

  async createCategory(category: Omit<Category, 'id'>): Promise<Category> {
    await delay(DELAY);
    const newCategory: Category = {
      ...category,
      id: `cat-${Date.now()}`,
    };
    mockCategories.push(newCategory);
    return newCategory;
  },

  async updateCategory(category: Category): Promise<void> {
    await delay(DELAY);
    const idx = mockCategories.findIndex(c => c.id === category.id);
    if (idx !== -1) mockCategories[idx] = category;
  },

  async deleteCategory(id: string): Promise<void> {
    await delay(DELAY);
    const idx = mockCategories.findIndex(c => c.id === id);
    if (idx !== -1) mockCategories.splice(idx, 1);
  },

  // Admin - Products
  async getProducts(): Promise<Product[]> {
    await delay(DELAY);
    return mockProducts;
  },

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    await delay(DELAY);
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
    };
    mockProducts.push(newProduct);
    return newProduct;
  },

  async updateProduct(product: Product): Promise<void> {
    await delay(DELAY);
    const idx = mockProducts.findIndex(p => p.id === product.id);
    if (idx !== -1) mockProducts[idx] = product;
  },

  async deleteProduct(id: string): Promise<void> {
    await delay(DELAY);
    const idx = mockProducts.findIndex(p => p.id === id);
    if (idx !== -1) mockProducts.splice(idx, 1);
  },

  // Admin - Store
  async getStore(): Promise<Store> {
    await delay(DELAY);
    return mockStore;
  },

  async updateStore(data: Partial<Store>): Promise<void> {
    await delay(DELAY);
    Object.assign(mockStore, data);
  },

  // Admin - Zones
  async getZones(): Promise<Zone[]> {
    await delay(DELAY);
    return mockZones;
  },

  async createZone(zone: Omit<Zone, 'id'>): Promise<Zone> {
    await delay(DELAY);
    const newZone: Zone = {
      ...zone,
      id: `zone-${Date.now()}`,
    };
    mockZones.push(newZone);
    return newZone;
  },

  async updateZone(zone: Zone): Promise<void> {
    await delay(DELAY);
    const idx = mockZones.findIndex(z => z.id === zone.id);
    if (idx !== -1) mockZones[idx] = zone;
  },

  async deleteZone(id: string): Promise<void> {
    await delay(DELAY);
    const idx = mockZones.findIndex(z => z.id === id);
    if (idx !== -1) mockZones.splice(idx, 1);
  },

  // Admin - Analytics events
  async getAnalyticsEvents(): Promise<AnalyticsEvent[]> {
    await delay(DELAY);
    return [];
  },
};

// Real API (to be used when VITE_USE_MOCKS=false)
const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Erro na requisição' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  getMenu: (slug: string) => request<MenuResponse>(`/stores/${slug}/menu`),
  getQuote: (data: QuoteRequest) => request<QuoteResponse>('/orders/quote', { method: 'POST', body: JSON.stringify(data) }),
  createOrder: (data: OrderRequest) => request<OrderResponse>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  trackOrder: (token: string) => request<OrderResponse>(`/orders/track/${token}`),
  sendAnalytics: (events: AnalyticsEvent[]) => request<void>('/analytics/events', { method: 'POST', body: JSON.stringify({ events }) }),

  getAdminOrders: () => request<AdminOrder[]>('/admin/orders', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  updateOrderStatus: (id: string, status: OrderStatus) => request<void>(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  getDashboard: () => request<DashboardMetrics>('/admin/analytics/dashboard', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  getStockAlerts: () => request<StockAlert[]>('/admin/analytics/stock-alerts', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  getAIInsights: () => request<AIInsight[]>('/admin/ai/insights', { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  signUpload: (filename: string, contentType: string) => request<UploadSignResponse>('/admin/uploads/sign', { method: 'POST', body: JSON.stringify({ filename, content_type: contentType }), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),

  // Admin - Categories
  getCategories: () => request<Category[]>('/admin/categories', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  createCategory: (data: Omit<Category, 'id'>) => request<Category>('/admin/categories', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  updateCategory: (category: Category) => request<void>(`/admin/categories/${category.id}`, { method: 'PATCH', body: JSON.stringify(category), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  deleteCategory: (id: string) => request<void>(`/admin/categories/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),

  // Admin - Products
  getProducts: () => request<Product[]>('/admin/products', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  createProduct: (data: Omit<Product, 'id'>) => request<Product>('/admin/products', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  updateProduct: (product: Product) => request<void>(`/admin/products/${product.id}`, { method: 'PATCH', body: JSON.stringify(product), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  deleteProduct: (id: string) => request<void>(`/admin/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),

  // Admin - Store
  getStore: () => request<Store>('/admin/store', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  updateStore: (data: Partial<Store>) => request<void>('/admin/store', { method: 'PATCH', body: JSON.stringify(data), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),

  // Admin - Zones
  getZones: () => request<Zone[]>('/admin/zones', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  createZone: (data: Omit<Zone, 'id'>) => request<Zone>('/admin/zones', { method: 'POST', body: JSON.stringify(data), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  updateZone: (zone: Zone) => request<void>(`/admin/zones/${zone.id}`, { method: 'PATCH', body: JSON.stringify(zone), headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
  deleteZone: (id: string) => request<void>(`/admin/zones/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),

  // Admin - Analytics events
  getAnalyticsEvents: () => request<AnalyticsEvent[]>('/admin/analytics/events', { headers: { Authorization: `Bearer ${localStorage.getItem('belorango:token')}` } }),
};

export function useMocks(): boolean {
  return import.meta.env.VITE_USE_MOCKS === 'true';
}

export const activeApi = useMocks() ? mockApi : api;