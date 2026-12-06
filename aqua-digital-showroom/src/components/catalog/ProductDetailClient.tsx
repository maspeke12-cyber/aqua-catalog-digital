'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ProductItem } from '@/types/showroom';
import { STORE_SETTINGS } from '@/data/homepageData';
import {
  buildProductWhatsAppMessage,
  DEFAULT_SALES_WHATSAPP,
  formatRupiah,
  STORE_GOOGLE_MAPS_URL,
} from '@/lib/showroomConfig';
import { normalizeCategoryLabel } from '@/lib/catalogUtils';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/SafeImage';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { ProductCard } from '@/components/cards/ProductCard';

interface Props {
  product: ProductItem;
  relatedProducts: ProductItem[];
}

function stripDuplicateTitleFromDetail(title: string, detail: string): string {
  let cleanDetail = detail.trim();
  const cleanTitle = title.trim();
  if (!cleanTitle || !cleanDetail) return cleanDetail;
  if (cleanDetail.toLowerCase().startsWith(cleanTitle.toLowerCase())) {
    cleanDetail = cleanDetail.slice(cleanTitle.length).replace(/^[\s:\-–—.,]+/, '').trim();
  }
  if (cleanDetail.length > 0) {
    cleanDetail = cleanDetail.charAt(0).toUpperCase() + cleanDetail.slice(1);
  }
  return cleanDetail || detail.trim();
}

function buildProductReasons(product: ProductItem): { title: string; detail: string }[] {
  if (product.reasons && product.reasons.length > 0) {
    return product.reasons.map((entry) => {
      const sep = entry.indexOf(':');
      if (sep > 0 && sep <= 70) {
        const title = entry.slice(0, sep).trim();
        const rawDetail = entry.slice(sep + 1).trim();
        return { title, detail: stripDuplicateTitleFromDetail(title, rawDetail) };
      }
      return { title: 'Keunggulan Fitur & Kenyamanan', detail: entry.trim() };
    });
  }

  const specs = product.specifications || [];
  const findSpec = (rx: RegExp) => specs.find((s) => rx.test(s.label))?.value?.trim();
  const fullText = [
    product.name,
    product.shortInfo,
    product.description,
    ...(product.highlights || []),
    ...specs.map((s) => `${s.label} ${s.value}`),
  ].join(' ');

  const results: { title: string; detail: string }[] = [];
  const cap = findSpec(/capacity|kapasitas|volume|liter|muatan|ukuran layar|screen/i);
  const freezer = findSpec(/freezer/i);
  const watt = findSpec(/power|watt|daya|konsumsi/i);
  const dim = findSpec(/dimension|dimensi/i);
  const material = findSpec(/material|bahan|pintu/i);
  const color = findSpec(/color|warna/i);

  if (cap) {
    if (/refrigerator|kulkas|cold chain|freezer/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas ${cap}${freezer ? ` & Freezer ${freezer}` : ''} untuk Stok Keluarga`,
        detail: `Ruang penyimpanan ${cap}${freezer ? ` dengan kompartemen freezer ${freezer}` : ''} memudahkan penataan sayur, buah, minuman, dan stok bahan makanan beku harian maupun mingguan.`,
      });
    } else if (/washing|mesin cuci/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas Cuci ${cap} Lebih Efisien Waktu`,
        detail: `Mampu menampung cucian harian keluarga maupun pakaian berukuran besar dalam sekali proses untuk menghemat waktu, air, dan tenaga.`,
      });
    } else if (/air conditioner|^ac$/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas Pendinginan ${cap} Merata ke Seluruh Ruangan`,
        detail: `Memberikan hembusan sejuk yang cepat dan stabil untuk menjaga kenyamanan ruang keluarga maupun kamar tidur.`,
      });
    } else if (/tv/i.test(product.categoryName)) {
      results.push({
        title: `Layar ${cap} untuk Pengalaman Nonton Lebih Nyaman`,
        detail: `Menyajikan tampilan visual luas dan jernih untuk hiburan keluarga, tayangan olahraga, maupun streaming film.`,
      });
    } else {
      results.push({
        title: `Kapasitas ${cap} Sesuai Kebutuhan Harian`,
        detail: `Dirancang dengan kapasitas ${cap} yang proporsional untuk menunjang aktivitas rumah tangga maupun usaha.`,
      });
    }
  }

  if (watt || /energy saving|hemat daya|inverter|low voltage|160v/i.test(fullText)) {
    const wattLabel = watt ? (/watt|w$/i.test(watt.trim()) ? watt : `${watt} Watt`) : 'Hemat Daya';
    const hasLowVolt = /160v|low voltage|wide voltage/i.test(fullText);
    results.push({
      title: watt ? `Konsumsi Daya Ringan (${wattLabel}) untuk Listrik Lebih Hemat` : 'Teknologi Hemat Energi untuk Penggunaan Jangka Panjang',
      detail: `${watt ? `Dengan konsumsi daya sekitar ${wattLabel}, unit ini membantu menjaga tagihan listrik bulanan tetap terkendali` : 'Sistem kelistrikan dirancang efisien untuk pemakaian rutin setiap hari'}${hasLowVolt ? ' sekaligus tetap bekerja stabil meski tegangan listrik rumah sedang turun.' : '.'}`,
    });
  }

  if (/defrost|no frost|cooling|pendingin|inverter|h-deo|fresh|fast freeze/i.test(fullText)) {
    const isSemiAuto = /semi-auto defrost/i.test(fullText);
    const isNoFrost = /no frost/i.test(fullText);
    results.push({
      title: isSemiAuto ? 'Perawatan Mudah dengan Sistem Semi-Auto Defrost' : isNoFrost ? 'Pendinginan Tanpa Bunga Es (No Frost)' : 'Sistem Pendinginan Stabil Menjaga Kesegaran Lebih Lama',
      detail: isSemiAuto
        ? 'Menjaga suhu dingin tetap optimal untuk kesegaran bahan makanan, serta memudahkan pencairan bunga es cukup dengan satu sentuhan tombol.'
        : isNoFrost
          ? 'Sirkulasi udara dingin menyebar merata ke setiap rak tanpa penumpukan bunga es sehingga bahan makanan tetap segar.'
          : 'Mendukung performa kerja yang konsisten untuk menjaga kualitas bahan makanan maupun kenyamanan keluarga setiap hari.',
    });
  } else if (/dolby|qled|4k|hdr|memc|hijab|quick wash|antibacterial|copper/i.test(fullText)) {
    results.push({
      title: 'Fitur Fungsional yang Memudahkan Aktivitas Rumah Tangga',
      detail: `Dilengkapi teknologi ${product.shortInfo || 'pilihan dari AQUA Elektronik'} agar pengoperasian lebih praktis, awet, dan nyaman digunakan.`,
    });
  }

  if (dim || material || color || /design|desain|slim|ringkas/i.test(fullText)) {
    const descParts = [
      dim ? `dimensi ringkas (${dim})` : '',
      material ? `material ${material.toLowerCase()}` : '',
      color ? `sentuhan warna ${color}` : '',
    ].filter(Boolean);
    results.push({
      title: `Desain Modern${color ? ` Warna ${color}` : ''} yang Hemat Ruang`,
      detail: descParts.length > 0
        ? `Memadukan ${descParts.join(', ')} sehingga mudah ditempatkan tanpa memakan banyak tempat sekaligus mempercantik interior rumah.`
        : 'Tampilan bodi modern dan proporsional sehingga mudah menyatu dengan tata ruang rumah maupun area usaha.',
    });
  }

  if (results.length < 2 && product.shortInfo) {
    results.push({
      title: 'Fitur Unggulan Sesuai Kebutuhan Harian',
      detail: `Mengusung keunggulan ${product.shortInfo} untuk memberikan kemudahan pemakaian dan daya tahan andal sehari-hari.`,
    });
  }

  return results.slice(0, 4);
}

export function ProductDetailClient({ product, relatedProducts }: Props) {
  const images = product.galleryImages?.length
    ? product.galleryImages
    : product.imageUrl
      ? [product.imageUrl]
      : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const hasPrice = typeof product.price === 'number' && product.price > 0;
  const hasInstallment =
    typeof product.monthlyInstallment === 'number' && product.monthlyInstallment > 0;
  const tenor = product.installmentTenor || 12;
  const financingNote =
    product.financingNote?.trim() ||
    'Tersedia cicilan Home Credit, Kredivo & Kredit Plus';
  const specs = product.specifications ?? [];
  const displayCategory = normalizeCategoryLabel(product.categoryName);
  const isReadyBadge = /ready/i.test(product.badge || '');
  const reasons = buildProductReasons(product);
  const waMessage = buildProductWhatsAppMessage(product);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <section className="border-b border-[#E5E5E5] py-6 sm:py-12">
          <Container>
            <Breadcrumb
              items={[
                { label: 'Beranda', href: '/' },
                { label: 'Katalog Produk', href: '/produk' },
                {
                  label: displayCategory,
                  href: `/produk?kategori=${encodeURIComponent(displayCategory)}`,
                },
                { label: product.name },
              ]}
              className="mb-5"
            />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7]">
                  <SafeImage
                    src={images[activeIdx]}
                    alt={product.name}
                    slotType="product"
                    eyebrow={displayCategory}
                    label={product.model}
                    ratioHint="4:3"
                  />
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`aspect-[4/3] overflow-hidden rounded-[6px] border bg-[#FAFAFA] ${
                        activeIdx === idx
                          ? 'border-[#0066B3] ring-1 ring-[#0066B3]'
                          : 'border-[#E5E5E5]'
                      }`}
                    >
                      {images[idx] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={images[idx]}
                          alt={`${product.name} ${idx + 1}`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[10px] font-medium text-[#6B6B6B]">
                          Foto {idx + 1}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2">
                  {product.badge && (
                    <Badge variant={isReadyBadge ? 'success' : 'aqua'}>
                      {product.badge}
                    </Badge>
                  )}
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">
                    {displayCategory} &bull; {product.model}
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-bold leading-tight text-[#111111] sm:text-3xl lg:text-4xl">
                  {product.name}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-[#6B6B6B] sm:text-base">
                  {product.description}
                </p>

                {isReadyBadge && (
                  <div className="mt-4 rounded-[8px] border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-900 sm:text-sm">
                    Unit tersedia di gerai CLEO ELECTRONICS by TIARA, Jl. Dewi Sartika No.66-72, Kota Palu. Hubungi sales AQUA untuk kunci stok &amp; promo hari ini.
                  </div>
                )}

                <ul className="mt-5 space-y-2 text-sm text-[#6B6B6B]">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0066B3]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 sm:p-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0066B3]">
                    Estimasi Harga &amp; Simulasi Cicilan
                  </p>
                  {hasPrice ? (
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                      <span className="text-2xl font-bold text-[#111111]">
                        Estimasi {formatRupiah(product.price as number)}
                      </span>
                      {typeof product.originalPrice === 'number' &&
                        product.originalPrice > (product.price as number) && (
                          <span className="text-xs text-[#6B6B6B] line-through">
                            {formatRupiah(product.originalPrice)}
                          </span>
                        )}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-base font-bold text-[#111111]">
                      Cek Harga Promo &amp; Cicilan Hari Ini
                    </p>
                  )}
                  {hasInstallment && (
                    <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-[6px] border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                      <span>
                        Estimasi Cicilan &plusmn;{formatRupiah(product.monthlyInstallment as number)}/bln
                      </span>
                      <span>&bull; Tenor {tenor} Bulan</span>
                    </div>
                  )}
                  <p className="mt-2.5 text-xs font-medium text-[#111111]">
                    {financingNote}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#6B6B6B]">
                    Harga estimasi gerai Palu. Hubungi sales AQUA untuk harga nett, promo cashback aktif, &amp; simulasi cicilan KTP.
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <WhatsAppButton
                    phone={DEFAULT_SALES_WHATSAPP}
                    size="lg"
                    fullWidth
                    message={waMessage}
                    label="Tanya Harga Promo & Stok Hari Ini"
                  />
                  <Link
                    href="/pembiayaan"
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-[6px] border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                  >
                    Info Pembiayaan
                  </Link>
                </div>

                <div className="mt-6 border-t border-[#E5E5E5] pt-4 text-xs text-[#6B6B6B]">
                  <p className="font-semibold text-[#111111]">
                    {STORE_SETTINGS.storeName} &bull; {STORE_SETTINGS.address}
                  </p>
                  <p className="mt-0.5">{STORE_SETTINGS.operationalHours}</p>
                  <a
                    href={STORE_GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-[#0066B3] transition hover:border-[#0066B3] hover:bg-[#F0F7FC]"
                  >
                    <span>Buka Lokasi Gerai di Google Maps &rarr;</span>
                  </a>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {reasons.length > 0 && (
          <section className="border-b border-[#E5E5E5] bg-white py-10 sm:py-14">
            <Container>
              <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0057B8]">
                  Manfaat untuk Kebutuhan Sehari-hari
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#111111] sm:text-2xl">
                  Alasan Memilih {product.name}
                </h2>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {reasons.map((item, idx) => (
                  <div key={idx} className="rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#111111] sm:text-base">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#444444]">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Container>
          </section>
        )}

        <section className="border-b border-[#E5E5E5] bg-[#F7F7F7] py-10 sm:py-14">
          <Container>
            <h2 className="text-xl font-bold text-[#111111] sm:text-2xl">Spesifikasi Produk</h2>
            <div className="mt-5 max-w-3xl overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-white">
              <dl className="divide-y divide-[#E5E5E5] text-sm">
                <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-3 sm:px-6">
                  <dt className="font-medium text-[#6B6B6B]">Merek</dt>
                  <dd className="font-semibold text-[#111111] sm:col-span-2">AQUA Elektronik</dd>
                </div>
                <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-3 sm:px-6">
                  <dt className="font-medium text-[#6B6B6B]">Kategori &amp; Model</dt>
                  <dd className="font-semibold text-[#111111] sm:col-span-2">
                    {displayCategory} &bull; {product.model}
                  </dd>
                </div>
                {specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-3 sm:px-6">
                    <dt className="font-medium text-[#6B6B6B]">{s.label}</dt>
                    <dd className="font-semibold text-[#111111] sm:col-span-2">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Container>
        </section>

        {relatedProducts.length > 0 && (
          <section className="py-10 sm:py-14">
            <Container>
              <h2 className="mb-6 text-xl font-bold text-[#111111] sm:text-2xl">
                Produk Lain di Showroom
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {relatedProducts.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </Container>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
