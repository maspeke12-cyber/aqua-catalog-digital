'use client';

import React from 'react';
import Link from 'next/link';
import {
  HERO_DATA as _BASE_HERO_DATA,
  SHOWROOM_PRODUCTS as _BASE_SHOWROOM_PRODUCTS,
  SHOWROOM_PROMOS as _BASE_SHOWROOM_PROMOS,
  STORE_SETTINGS as _BASE_STORE_SETTINGS,
} from '@/data/homepageData';
import defaultCmsData from '@/data/showroom-cms.json';
import { ProductItem, PromoItem } from '@/types/showroom';
import {
  buildWhatsAppHref,
  DEFAULT_SALES_WHATSAPP,
  formatRupiah,
} from '@/lib/showroomConfig';
import {
  LOCALIZED_CATEGORIES,
  normalizeCategoryLabel,
} from '@/lib/catalogUtils';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';

export function HomepagePreview({ cmsData }: { cmsData?: Record<string, unknown> } = {}) {
  const _cms = (cmsData || defaultCmsData) as Record<string, unknown>;
  const HERO_DATA = {
    ..._BASE_HERO_DATA,
    ...((_cms.hero as Record<string, string>) || {}),
  };
  const STORE_SETTINGS = {
    ..._BASE_STORE_SETTINGS,
    ...((_cms.settings as Record<string, unknown>) || {}),
  };
  const rawPromos: PromoItem[] = Array.isArray(_cms.promos)
    ? (_cms.promos as PromoItem[])
    : _BASE_SHOWROOM_PROMOS;

  const SHOWROOM_PROMOS = rawPromos.filter((promo, idx, arr) => {
    const keyTitle = (promo.title || '').trim().toLowerCase();
    const keyPoster = (promo.posterUrl || '').trim().toLowerCase();
    return (
      arr.findIndex(
        (other) =>
          (keyPoster && (other.posterUrl || '').trim().toLowerCase() === keyPoster) ||
          (keyTitle && (other.title || '').trim().toLowerCase() === keyTitle)
      ) === idx
    );
  });

  const SHOWROOM_PRODUCTS: ProductItem[] = Array.isArray(_cms.products)
    ? (_cms.products as ProductItem[])
    : _BASE_SHOWROOM_PRODUCTS;

  const FEATURED_PRODUCTS = (() => {
    const selected = SHOWROOM_PRODUCTS.filter((item) => Boolean(item?.featured)).sort(
      (a, b) => (a?.featuredOrder ?? 999) - (b?.featuredOrder ?? 999)
    );
    return selected.length > 0 ? selected : SHOWROOM_PRODUCTS.slice(0, 6);
  })();

  const whatsappDigits = DEFAULT_SALES_WHATSAPP;
  const featuredCols = (_cms.settings as { featuredColumns?: number } | undefined)?.featuredColumns;

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-900">
      <AnnouncementBar />
      <Header />

      <main className="flex-1 pb-12">
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 pt-3 pb-5 sm:px-6 sm:pt-8 sm:pb-10 lg:px-8">
            <div className="grid gap-4 sm:gap-7 lg:grid-cols-12 lg:items-center">
              <div className="space-y-2.5 sm:space-y-4 lg:col-span-6">
                <p className="inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-sky-700 sm:px-3 sm:py-1 sm:text-xs">
                  {String(STORE_SETTINGS.storeName || 'CLEO ELECTRONICS by TIARA')} &bull; Kota Palu
                </p>
                <h1 className="text-xl font-bold leading-snug tracking-tight text-neutral-950 sm:text-3xl lg:text-4xl">
                  {HERO_DATA.headline}
                </h1>
                <p className="line-clamp-2 text-xs leading-relaxed text-neutral-600 sm:line-clamp-none sm:text-sm">
                  {HERO_DATA.subheadline}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 sm:flex sm:flex-row sm:gap-3">
                  <Link
                    href="/produk"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-neutral-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 sm:min-h-[46px] sm:rounded-xl sm:px-6 sm:text-sm"
                  >
                    Jelajahi Katalog
                  </Link>
                  <a
                    href={buildWhatsAppHref(
                      whatsappDigits,
                      'Halo Kak Ridwan, saya melihat katalog website CLEO ELECTRONICS Palu dan ingin konsultasi produk AQUA Elektronik.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#16A34A] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#15803D] sm:min-h-[46px] sm:rounded-xl sm:px-6 sm:text-sm"
                  >
                    Konsultasi via WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm sm:rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={HERO_DATA.bannerImageUrl || '/images/banners/hero-banner.png'}
                    alt={HERO_DATA.headline || 'AQUA Digital Showroom'}
                    className="block max-h-[210px] w-full object-contain bg-white sm:max-h-none sm:h-auto"
                  />
                  <div className="flex items-center justify-between border-t border-neutral-100 px-3 py-2 text-[11px] sm:px-4 sm:py-2.5 sm:text-xs">
                    <span className="font-medium text-neutral-700">
                      CLEO ELECTRONICS by TIARA &bull; Palu
                    </span>
                    <span className="font-semibold text-sky-700">AQUA Elektronik</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <p className="text-[11px] font-bold tracking-wider text-sky-700 uppercase sm:text-xs">
            KATEGORI PRODUK
          </p>
          <h2 className="mt-1 text-lg font-bold text-neutral-950 sm:text-2xl">
            Telusuri Berdasarkan Kategori
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {LOCALIZED_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/produk?kategori=${encodeURIComponent(cat.name)}`}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-3 transition hover:border-sky-400 hover:shadow-sm sm:p-4"
              >
                <div>
                  <p className="text-xs font-bold text-neutral-900 sm:text-sm">{cat.name}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] text-neutral-500">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-sky-700 uppercase sm:text-xs">
                KATALOG PILIHAN
              </p>
              <h2 className="mt-1 text-lg font-bold text-neutral-950 sm:text-2xl">
                Katalog Produk Showroom
              </h2>
            </div>
            <Link href="/produk" className="text-xs font-semibold text-sky-700 hover:underline sm:text-sm">
              Lihat Semua ({SHOWROOM_PRODUCTS.length}) &rarr;
            </Link>
          </div>

          {FEATURED_PRODUCTS.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
              <p className="text-sm font-medium text-neutral-700">
                Daftar unit showroom sedang diperbarui. Hubungi Kak Ridwan via WhatsApp untuk ketersediaan stok hari ini.
              </p>
            </div>
          ) : (
            <div
              className={
                featuredCols === 2
                  ? 'mt-4 grid grid-cols-2 gap-3 sm:gap-5'
                  : featuredCols === 4
                    ? 'mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'
                    : 'mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3'
              }
            >
              {FEATURED_PRODUCTS.map((item) => {
                const imgSrc = item.imageUrl || item.galleryImages?.[0];
                const hasPrice = typeof item.price === 'number' && item.price > 0;
                const hasInstallment =
                  typeof item.monthlyInstallment === 'number' && item.monthlyInstallment > 0;
                const displayCat = normalizeCategoryLabel(item.categoryName);

                return (
                  <div
                    key={item.id || item.slug}
                    className="flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm sm:rounded-2xl"
                  >
                    <div>
                      <Link href={`/produk/${item.slug || item.id}`} className="relative block bg-neutral-50 p-2.5 sm:p-4">
                        {item.badge && (
                          <span className="absolute left-2 top-2 rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs">
                            {item.badge}
                          </span>
                        )}
                        {imgSrc ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imgSrc}
                            alt={item.name}
                            className="mx-auto block h-32 w-full object-contain sm:h-52"
                          />
                        ) : (
                          <div className="flex h-32 items-center justify-center text-xs text-neutral-400 sm:h-52">
                            {item.model}
                          </div>
                        )}
                      </Link>
                      <div className="p-2.5 sm:p-4">
                        <p className="truncate text-[10px] font-medium text-neutral-500 sm:text-xs">
                          {displayCat} &bull; {item.model}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-xs font-bold text-neutral-950 sm:text-base">
                          <Link href={`/produk/${item.slug || item.id}`} className="hover:text-sky-700">
                            {item.name}
                          </Link>
                        </h3>

                        <div className="mt-2 border-t border-neutral-100 pt-2">
                          {hasPrice ? (
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-neutral-950 sm:text-sm">
                                Estimasi {formatRupiah(item.price as number)}
                              </p>
                              {hasInstallment && (
                                <span className="inline-block rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 sm:text-[11px]">
                                  Cicilan &plusmn;{formatRupiah(item.monthlyInstallment as number)}/bln
                                </span>
                              )}
                            </div>
                          ) : (
                            <p className="text-[11px] font-semibold text-[#16A34A] sm:text-xs">
                              Cek Harga Promo &amp; Cicilan &bull; Chat WA
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-neutral-100 px-2.5 py-2 sm:px-4 sm:py-3">
                      <Link
                        href={`/produk/${item.slug || item.id}`}
                        className="block w-full rounded-lg bg-neutral-950 py-2 text-center text-[11px] font-semibold text-white hover:bg-neutral-800 sm:rounded-xl sm:py-2.5 sm:text-xs"
                      >
                        Lihat Detail Unit
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {SHOWROOM_PROMOS.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <p className="text-[11px] font-bold tracking-wider text-sky-700 uppercase sm:text-xs">
              PROMO &amp; PROGRAM SHOWROOM
            </p>
            <h2 className="mt-1 text-lg font-bold text-neutral-950 sm:text-2xl">
              Informasi Penawaran Berjalan
            </h2>
            <p className="mt-1 text-xs text-neutral-600 sm:text-sm">
              Informasi program promo resmi ditampilkan beserta periode berlaku dan konsultasi langsung ke Kak Ridwan.
            </p>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {SHOWROOM_PROMOS.map((promo, idx) => (
                <div
                  key={promo.id || idx}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
                >
                  <div>
                    {promo.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={promo.posterUrl}
                        alt={promo.title}
                        className="block h-auto w-full object-contain"
                      />
                    ) : null}
                    <div className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md bg-neutral-950 px-2.5 py-1 text-xs font-semibold text-white">
                          {promo.label || 'Program Showroom'}
                        </span>
                        <span className="text-xs font-medium text-sky-700">{promo.period}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-neutral-950 sm:text-lg">
                        {promo.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                        {promo.description}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-neutral-100 px-4 py-3 sm:px-5 sm:py-4">
                    <a
                      href={buildWhatsAppHref(
                        whatsappDigits,
                        `Halo Kak Ridwan, saya melihat promo "${promo.title}" di website CLEO ELECTRONICS Palu. Boleh info detail promo dan unit yang tersedia?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#16A34A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#15803D] sm:text-sm"
                    >
                      Tanya Promo Ini via WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-4 pt-2 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-bold tracking-wider text-sky-700 uppercase">
                LAYANAN KONSULTASI SHOWROOM
              </p>
              <h2 className="mt-1 text-lg font-bold text-neutral-950 sm:text-xl">
                Butuh Rekomendasi Tipe &amp; Ukuran Unit AQUA?
              </h2>
              <p className="mt-1 text-xs text-neutral-600 sm:text-sm">
                Kunjungi {String(STORE_SETTINGS.storeName || 'CLEO ELECTRONICS by TIARA')} di{' '}
                {String(STORE_SETTINGS.address || 'Jl. Dewi Sartika No.66-72, Kota Palu')} ({String(STORE_SETTINGS.operationalHours || 'Senin - Sabtu 08.30 - 22.00 WITA dan Minggu 09.00 - 22.00 WITA')}).
              </p>
            </div>
            <a
              href={buildWhatsAppHref(
                whatsappDigits,
                'Halo Kak Ridwan, saya ingin tanya promo dan stok unit AQUA Elektronik di CLEO ELECTRONICS Palu.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]"
            >
              Chat WhatsApp Kak Ridwan
            </a>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

export default HomepagePreview;
