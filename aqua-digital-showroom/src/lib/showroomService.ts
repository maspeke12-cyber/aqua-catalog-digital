import cmsData from '@/data/showroom-cms.json';
import { FINANCING_PARTNERS, HERO_DATA, SHOWROOM_CATEGORIES, SHOWROOM_PRODUCTS, SHOWROOM_PROMOS, STORE_SETTINGS } from '@/data/homepageData';
import { ProductItem, PromoItem, StoreSettings } from '@/types/showroom';

export type HeroData = Omit<typeof HERO_DATA, "bannerImageUrl"> & { bannerImageUrl?: string };

export interface ShowroomPayload {
  settings: StoreSettings;
  hero: HeroData;
  products: ProductItem[];
  promos: PromoItem[];
}

export async function getShowroomData(): Promise<ShowroomPayload> {
  try {
    const rawUrl =
      'https://raw.githubusercontent.com/maspeke12-cyber/aqua-catalog-digital/main/aqua-digital-showroom/src/data/showroom-cms.json?t=' +
      Math.floor(Date.now() / 15000);
    const res = await fetch(rawUrl, { next: { revalidate: 15 } });
    if (res.ok) {
      const remote = (await res.json()) as Partial<ShowroomPayload>;
      return {
        settings: { ...STORE_SETTINGS, ...(remote.settings ?? {}) },
        hero: { ...HERO_DATA, ...(remote.hero ?? {}) },
        products: Array.isArray(remote.products) ? remote.products : SHOWROOM_PRODUCTS,
        promos: Array.isArray(remote.promos) ? remote.promos : [],
      };
    }
  } catch {
    // fallback ke data lokal jika raw fetch gagal
  }
  const local = cmsData as Partial<ShowroomPayload>;
  return {
    settings: { ...STORE_SETTINGS, ...(local.settings ?? {}) },
    hero: { ...HERO_DATA, ...(local.hero ?? {}) },
    products: Array.isArray(local.products) ? local.products : SHOWROOM_PRODUCTS,
    promos: Array.isArray(local.promos) ? local.promos : [],
  };
}

export { HERO_DATA, SHOWROOM_CATEGORIES, FINANCING_PARTNERS };
