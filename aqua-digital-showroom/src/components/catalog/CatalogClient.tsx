'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SHOWROOM_PRODUCTS, STORE_SETTINGS } from '@/data/homepageData';
import { ProductItem } from '@/types/showroom';
import { DEFAULT_SALES_WHATSAPP } from '@/lib/showroomConfig';
import {
  CatalogSortMode,
  LOCALIZED_CATEGORIES,
  matchesCategoryFilter,
  normalizeCategoryLabel,
  sortCatalogProducts,
} from '@/lib/catalogUtils';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import { ProductCard } from '@/components/cards/ProductCard';

export function CatalogClient({
  initialProducts = SHOWROOM_PRODUCTS,
}: {
  initialProducts?: ProductItem[];
}) {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('kategori');
  const initialCategory = useMemo(() => {
    if (!initialParam) return 'ALL';
    const raw = decodeURIComponent(initialParam).trim();
    if (!raw || raw.toUpperCase() === 'ALL' || raw.toLowerCase() === 'semua') return 'ALL';
    const normalized = normalizeCategoryLabel(raw);
    const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const found = LOCALIZED_CATEGORIES.find(
      (c) =>
        c.name.toLowerCase() === raw.toLowerCase() ||
        c.name.toLowerCase() === normalized.toLowerCase() ||
        c.slug.toLowerCase() === raw.toLowerCase() ||
        slugify(c.name) === slugify(raw)
    );
    return found ? found.name : normalized;
  }, [initialParam]);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<CatalogSortMode>('recommended');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialProducts.filter((item) => {
      const matchCat = matchesCategoryFilter(item, selectedCategory);
      const displayCat = normalizeCategoryLabel(item.categoryName).toLowerCase();
      const matchQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q) ||
        displayCat.includes(q);
      return matchCat && matchQ;
    });
    return sortCatalogProducts(list, sortMode);
  }, [initialProducts, selectedCategory, searchQuery, sortMode]);

  const categoryFilterList = ['ALL', ...LOCALIZED_CATEGORIES.map((c) => c.name)];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <AnnouncementBar />
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="flex-1 pb-12">
        <section className="border-b border-[#E5E5E5] bg-[#F7F7F7] py-6 sm:py-10">
          <Container>
            <Breadcrumb
              items={[{ label: 'Beranda', href: '/' }, { label: 'Katalog Produk' }]}
              className="mb-3"
            />
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <Badge variant="aqua">{STORE_SETTINGS.storeTagline}</Badge>
                <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.02em] text-[#111111] sm:text-4xl">
                  Katalog Lengkap AQUA Elektronik
                </h1>
                <p className="mt-1.5 max-w-2xl text-xs text-[#6B6B6B] sm:text-sm">
                  Telusuri jajaran perangkat elektronik AQUA di {STORE_SETTINGS.address}.
                </p>
              </div>
              <div className="w-full lg:w-80">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Cari produk atau kode model..."
                />
              </div>
            </div>
          </Container>
        </section>

        <section className="border-b border-[#E5E5E5] bg-white py-3.5 sm:py-4">
          <Container>
            <div className="flex flex-col justify-between gap-3.5 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {categoryFilterList.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex min-h-[36px] items-center rounded-[6px] border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <span>{cat === 'ALL' ? 'Semua' : cat}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#6B6B6B]">
                  Menampilkan <strong className="text-[#111111]">{filteredProducts.length}</strong> unit
                </span>
                <select
                  aria-label="Urutkan produk"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as CatalogSortMode)}
                  className="min-h-[36px] rounded-[6px] border border-[#E5E5E5] bg-white px-3 text-xs font-semibold text-[#111111]"
                >
                  <option value="recommended">Rekomendasi Showroom</option>
                  <option value="promo">Promo &amp; Cashback</option>
                  <option value="ready">Stok Ready</option>
                  <option value="price-asc">Harga Terendah</option>
                  <option value="price-desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>
          </Container>
        </section>

        <section className="py-6 sm:py-12">
          <Container>
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-8 text-center">
                <p className="text-base font-bold text-[#111111]">
                  Produk belum ditemukan pada filter ini
                </p>
                <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                  <SecondaryButton
                    size="md"
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setSearchQuery('');
                      setSortMode('recommended');
                    }}
                  >
                    Reset Filter
                  </SecondaryButton>
                  <WhatsAppButton
                    phone={DEFAULT_SALES_WHATSAPP}
                    size="md"
                    label="Konsultasi via WhatsApp"
                  />
                </div>
              </div>
            )}
          </Container>
        </section>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
