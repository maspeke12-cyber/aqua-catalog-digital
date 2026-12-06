import { ProductItem } from '@/types/showroom';

export type LocalizedCategoryName =
  | 'Promo Spesial'
  | 'TV'
  | 'Kulkas'
  | 'Mesin Cuci'
  | 'AC'
  | 'Audio'
  | 'Rumah Tangga'
  | 'Freezer & Showcase';

export interface LocalizedCategoryOption {
  id: string;
  name: LocalizedCategoryName;
  slug: string;
  description: string;
}

export const LOCALIZED_CATEGORIES: LocalizedCategoryOption[] = [
  { id: 'cat-promo', name: 'Promo Spesial', slug: 'promo-spesial', description: 'Unit pilihan dengan penawaran promo & cashback aktif.' },
  { id: 'cat-tv', name: 'TV', slug: 'tv', description: 'Televisi layar jernih berbagai ukuran untuk ruang keluarga.' },
  { id: 'cat-kulkas', name: 'Kulkas', slug: 'kulkas', description: 'Lemari es satu pintu, dua pintu, side by side & multi door.' },
  { id: 'cat-mesin-cuci', name: 'Mesin Cuci', slug: 'mesin-cuci', description: 'Mesin cuci 2 tabung, top loading, dan front loading.' },
  { id: 'cat-ac', name: 'AC', slug: 'ac', description: 'Pendingin ruangan standar dan inverter hemat daya.' },
  { id: 'cat-audio', name: 'Audio', slug: 'audio', description: 'Perangkat tata suara dan speaker untuk hiburan rumah.' },
  { id: 'cat-rumah-tangga', name: 'Rumah Tangga', slug: 'rumah-tangga', description: 'Peralatan elektronik ringkas penunjang aktivitas harian.' },
  { id: 'cat-freezer', name: 'Freezer & Showcase', slug: 'freezer-showcase', description: 'Chest freezer dan showcase pendingin untuk rumah & usaha.' },
];

const LEGACY_MAP: Record<string, LocalizedCategoryName> = {
  'promo spesial': 'Promo Spesial', 'promo-spesial': 'Promo Spesial',
  tv: 'TV', kulkas: 'Kulkas', refrigerator: 'Kulkas',
  'mesin cuci': 'Mesin Cuci', 'mesin-cuci': 'Mesin Cuci', 'washing machine': 'Mesin Cuci',
  ac: 'AC', 'air conditioner': 'AC', audio: 'Audio',
  'rumah tangga': 'Rumah Tangga', 'rumah-tangga': 'Rumah Tangga', 'small appliances': 'Rumah Tangga',
  'freezer & showcase': 'Freezer & Showcase', 'freezer-showcase': 'Freezer & Showcase', 'cold chain': 'Freezer & Showcase',
};

export function normalizeCategoryLabel(raw?: string): string {
  if (!raw) return 'Rumah Tangga';
  return LEGACY_MAP[raw.trim().toLowerCase()] || raw.trim();
}

export function isPromoProduct(p: ProductItem): boolean {
  const disc = typeof p.price === 'number' && typeof p.originalPrice === 'number' && p.originalPrice > p.price;
  return disc || /promo|cashback|spesial|diskon|hemat|deal/.test(`${p.badge || ''} ${p.categoryName || ''}`.toLowerCase()) || Boolean(p.featured);
}

export function isReadyStockProduct(p: ProductItem): boolean {
  return !/habis|kosong|indent|pre-order/.test(`${p.badge || ''} ${p.shortInfo || ''}`.toLowerCase());
}

export function matchesCategoryFilter(p: ProductItem, selected: string): boolean {
  if (!selected || selected === 'ALL') return true;
  const norm = normalizeCategoryLabel(selected);
  if (norm === 'Promo Spesial') return isPromoProduct(p);
  return normalizeCategoryLabel(p.categoryName) === norm;
}

export type CatalogSortMode = 'recommended' | 'promo' | 'ready' | 'price-asc' | 'price-desc';

export function sortCatalogProducts(items: ProductItem[], mode: CatalogSortMode): ProductItem[] {
  const list = [...items];
  if (mode === 'recommended') {
    return list.sort((a, b) => (a.featured ? 0 : 1) - (b.featured ? 0 : 1) || (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));
  }
  if (mode === 'promo') {
    return list.sort((a, b) => (isPromoProduct(a) ? 0 : 1) - (isPromoProduct(b) ? 0 : 1));
  }
  if (mode === 'ready') {
    return list.sort((a, b) => (/ready/i.test(a.badge || '') ? 0 : isReadyStockProduct(a) ? 1 : 2) - (/ready/i.test(b.badge || '') ? 0 : isReadyStockProduct(b) ? 1 : 2));
  }
  if (mode === 'price-asc') {
    return list.sort((a, b) => (typeof a.price === 'number' && a.price > 0 ? a.price : Infinity) - (typeof b.price === 'number' && b.price > 0 ? b.price : Infinity));
  }
  if (mode === 'price-desc') {
    return list.sort((a, b) => {
      const ap = typeof a.price === 'number' && a.price > 0 ? a.price : -1;
      const bp = typeof b.price === 'number' && b.price > 0 ? b.price : -1;
      if (ap === -1 && bp === -1) return 0;
      if (ap === -1) return 1;
      if (bp === -1) return -1;
      return bp - ap;
    });
  }
  return list;
}
