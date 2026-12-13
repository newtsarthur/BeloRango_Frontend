/** LocalStorage utilities for cart persistence and taste profile */

const NAMESPACE = 'belorango';

function getKey(storeSlug: string, suffix: string): string {
  return `${NAMESPACE}:${storeSlug}:${suffix}`;
}

export interface StoredCart {
  items: CartItem[];
  updatedAt: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  addons: { addonId: string; optionId: string; quantity: number }[];
}

export interface TasteProfile {
  categories: Record<string, number>; // categoryId -> score
  products: Record<string, number>; // productId -> score
  lastUpdated: number;
}

const TASTE_DECAY_DAYS = 30;
const TASTE_DECAY_FACTOR = 0.95; // daily decay

export function loadCart(storeSlug: string): StoredCart | null {
  try {
    const data = localStorage.getItem(getKey(storeSlug, 'cart'));
    if (!data) return null;
    const parsed = JSON.parse(data) as StoredCart;
    // Check if older than 30 days
    if (Date.now() - parsed.updatedAt > TASTE_DECAY_DAYS * 24 * 60 * 60 * 1000) {
      clearCart(storeSlug);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCart(storeSlug: string, items: CartItem[]): void {
  const data: StoredCart = { items, updatedAt: Date.now() };
  localStorage.setItem(getKey(storeSlug, 'cart'), JSON.stringify(data));
}

export function clearCart(storeSlug: string): void {
  localStorage.removeItem(getKey(storeSlug, 'cart'));
}

export function loadTasteProfile(storeSlug: string): TasteProfile {
  try {
    const data = localStorage.getItem(getKey(storeSlug, 'taste'));
    if (!data) return { categories: {}, products: {}, lastUpdated: Date.now() };
    const parsed = JSON.parse(data) as TasteProfile;
    // Apply time decay
    const daysSinceUpdate = (Date.now() - parsed.lastUpdated) / (24 * 60 * 60 * 1000);
    if (daysSinceUpdate > TASTE_DECAY_DAYS) {
      return { categories: {}, products: {}, lastUpdated: Date.now() };
    }
    const decay = Math.pow(TASTE_DECAY_FACTOR, daysSinceUpdate);
    return {
      categories: Object.fromEntries(Object.entries(parsed.categories).map(([k, v]) => [k, v * decay])),
      products: Object.fromEntries(Object.entries(parsed.products).map(([k, v]) => [k, v * decay])),
      lastUpdated: parsed.lastUpdated,
    };
  } catch {
    return { categories: {}, products: {}, lastUpdated: Date.now() };
  }
}

export function saveTasteProfile(storeSlug: string, profile: TasteProfile): void {
  localStorage.setItem(getKey(storeSlug, 'taste'), JSON.stringify({ ...profile, lastUpdated: Date.now() }));
}

export function recordProductView(storeSlug: string, productId: string, categoryId: string): void {
  const profile = loadTasteProfile(storeSlug);
  profile.products[productId] = (profile.products[productId] || 0) + 1;
  profile.categories[categoryId] = (profile.categories[categoryId] || 0) + 0.5;
  saveTasteProfile(storeSlug, profile);
}

export function recordProductClick(storeSlug: string, productId: string, categoryId: string): void {
  const profile = loadTasteProfile(storeSlug);
  profile.products[productId] = (profile.products[productId] || 0) + 3;
  profile.categories[categoryId] = (profile.categories[categoryId] || 0) + 1;
  saveTasteProfile(storeSlug, profile);
}

export function recordOrder(storeSlug: string, productIds: string[], categoryIds: string[]): void {
  const profile = loadTasteProfile(storeSlug);
  for (const pid of productIds) {
    profile.products[pid] = (profile.products[pid] || 0) + 10;
  }
  for (const cid of categoryIds) {
    profile.categories[cid] = (profile.categories[cid] || 0) + 5;
  }
  saveTasteProfile(storeSlug, profile);
}

export function getTopCategories(storeSlug: string, limit = 3): string[] {
  const profile = loadTasteProfile(storeSlug);
  return Object.entries(profile.categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id);
}

export function getTopProducts(storeSlug: string, limit = 5): string[] {
  const profile = loadTasteProfile(storeSlug);
  return Object.entries(profile.products)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id);
}

export function getRecommendedProducts(
  storeSlug: string,
  allProducts: { id: string; category_id: string; is_active: boolean; stock_enabled: boolean; stock_qty: number }[],
  limit = 4
): string[] {
  const topProducts = getTopProducts(storeSlug, 10);
  const topCategories = getTopCategories(storeSlug, 3);

  // Filter available products
  const available = allProducts.filter(p => p.is_active && (!p.stock_enabled || p.stock_qty > 0));

  // Score products
  const scored = available.map(p => {
    let score = 0;
    const prodIdx = topProducts.indexOf(p.id);
    if (prodIdx >= 0) score += (10 - prodIdx) * 5;
    if (topCategories.includes(p.category_id)) score += 3;
    return { id: p.id, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.id);
}

export function clearOldData(storeSlug: string): void {
  const keys = Object.keys(localStorage);
  const prefix = `${NAMESPACE}:${storeSlug}:`;
  const cutoff = Date.now() - TASTE_DECAY_DAYS * 24 * 60 * 60 * 1000;

  for (const key of keys) {
    if (key.startsWith(prefix)) {
      try {
        const data = JSON.parse(localStorage.getItem(key) || '{}');
        if (data.updatedAt && data.updatedAt < cutoff) {
          localStorage.removeItem(key);
        } else if (data.lastUpdated && data.lastUpdated < cutoff) {
          localStorage.removeItem(key);
        }
      } catch {
        localStorage.removeItem(key);
      }
    }
  }
}