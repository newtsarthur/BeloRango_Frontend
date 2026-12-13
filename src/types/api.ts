/** Contract types matching the API specification (money in centavos) */

export interface Category {
  id: string;
  store_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface ProductAddonOption {
  id: string;
  addon_id: string;
  name: string;
  price_cents: number;
  sort_order: number;
}

export interface ProductAddon {
  id: string;
  product_id: string;
  name: string;
  type: 'single' | 'multiple';
  required: boolean;
  min_select: number;
  max_select: number;
  options: ProductAddonOption[];
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price_cents: number;
  image_url: string | null;
  image_thumb_url: string | null;
  is_active: boolean;
  stock_enabled: boolean;
  stock_qty: number;
  stock_min: number;
  sort_order: number;
  addons: ProductAddon[];
}

export interface Zone {
  id: string;
  store_id: string;
  name: string;
  fee_cents: number;
  min_order_cents: number;
  is_active: boolean;
}

export interface Store {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  phone: string | null;
  address: string | null;
  logo_url: string | null;
  cover_url: string | null;
  primary_color: string;
  is_open: boolean;
  pickup_enabled: boolean;
  pickup_min_order_cents: number;
}

export interface MenuResponse {
  store: Store;
  categories: Category[];
  products: Product[];
  zones: Zone[];
}

export interface OrderItemAddon {
  addon_id: string;
  option_id: string;
  quantity: number;
}

export interface OrderItem {
  product_id: string;
  quantity: number;
  unit_price_cents: number;
  addons: OrderItemAddon[];
}

export interface OrderRequest {
  store_id: string;
  items: OrderItem[];
  type: 'delivery' | 'pickup';
  zone_id: string | null;
  address: string | null;
  neighborhood: string | null;
  notes: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  payment_method: 'cash_on_delivery' | 'pix';
  marketing_opt_in: boolean;
  marketing_whatsapp: string | null;
  marketing_email: string | null;
}

export interface QuoteRequest {
  store_id: string;
  items: OrderItem[];
  type: 'delivery' | 'pickup';
  zone_id: string | null;
}

export interface QuoteResponse {
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  min_order_cents: number;
  meets_minimum: boolean;
}

export interface OrderResponse {
  id: string;
  token: string;
  status: OrderStatus;
  created_at: string;
  estimated_ready_at: string | null;
  items: OrderItemDetail[];
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  type: 'delivery' | 'pickup';
  address: string | null;
  neighborhood: string | null;
  customer_name: string;
  customer_phone: string;
}

export interface OrderItemDetail {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price_cents: number;
  addons: {
    addon_name: string;
    option_name: string;
    price_cents: number;
    quantity: number;
  }[];
}

export type OrderStatus =
  | 'novo'
  | 'aceito'
  | 'preparando'
  | 'pronto'
  | 'em_rota'
  | 'entregue'
  | 'cancelado';

export interface AnalyticsEvent {
  event: string;
  store_slug: string;
  session_id: string;
  product_id?: string;
  category_id?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface AdminOrder {
  id: string;
  token: string;
  status: OrderStatus;
  created_at: string;
  type: 'delivery' | 'pickup';
  customer_name: string;
  customer_phone: string;
  total_cents: number;
  items_count: number;
}

export interface DashboardMetrics {
  revenue_month_cents: number;
  orders_count: number;
  avg_ticket_cents: number;
  conversion_rate: number;
  active_carts: number;
  abandoned_carts: number;
}

export interface StockAlert {
  product_id: string;
  product_name: string;
  current_qty: number;
  min_qty: number;
}

export interface AIInsight {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
}

export interface UploadSignResponse {
  upload_url: string;
  file_path: string;
  public_url: string;
  expires_at: string;
}