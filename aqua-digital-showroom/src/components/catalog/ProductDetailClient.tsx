'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ProductItem } from '@/types/showroom';
import { STORE_SETTINGS } from '@/data/homepageData';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/SafeImage';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { FloatingWhatsApp } from '@/components/ui/FloatingWhatsApp';
import { ProductCard } from '@/components/cards/ProductCard';

interface Props { product: ProductItem; relatedProducts: ProductItem[]; }

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}


function buildProductReasons(product: ProductItem): { title: string; detail: string }[] {
  if (product.reasons && product.reasons.length > 0) {
    return product.reasons.map((entry) => {
      const sep = entry.indexOf(':');
      if (sep > 0 && sep < 70) {
        return {
          title: entry.slice(0, sep).trim(),
          detail: entry.slice(sep + 1).trim(),
        };
      }
      return {
        title: 'Keunggulan Fitur & Kenyamanan',
        detail: entry.trim(),
      };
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

  // 1. Kapasitas & Kebutuhan Harian
  if (cap) {
    if (/refrigerator|cold chain/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas ${cap}${freezer ? ` & Freezer ${freezer}` : ''} untuk Stok Keluarga`,
        detail: `Ruang penyimpanan ${cap}${freezer ? ` dengan kompartemen freezer ${freezer}` : ''} memudahkan penataan sayur, buah, minuman, dan stok bahan makanan beku untuk kebutuhan harian maupun mingguan tanpa berdesakan.`,
      });
    } else if (/washing/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas Cuci ${cap} Lebih Efisien Waktu`,
        detail: `Mampu menampung cucian harian keluarga maupun pakaian berukuran besar dalam sekali proses, menghemat waktu, air, dan tenaga di rumah.`,
      });
    } else if (/air conditioner/i.test(product.categoryName)) {
      results.push({
        title: `Kapasitas Pendinginan ${cap} Merata ke Seluruh Ruangan`,
        detail: `Memberikan hembusan sejuk yang cepat dan stabil untuk menjaga kenyamanan ruang keluarga maupun kamar tidur sepanjang hari.`,
      });
    } else if (/tv/i.test(product.categoryName)) {
      results.push({
        title: `Layar ${cap} untuk Pengalaman Nonton Lebih Nyaman`,
        detail: `Menyajikan tampilan visual luas dan jernih untuk hiburan keluarga, tayangan olahraga, maupun streaming film di ruang tamu.`,
      });
    } else {
      results.push({
        title: `Kapasitas ${cap} Sesuai Kebutuhan Harian`,
        detail: `Dirancang dengan kapasitas ${cap} yang proporsional untuk menunjang aktivitas rumah tangga maupun usaha secara praktis.`,
      });
    }
  }

  // 2. Efisiensi Daya & Listrik Rumah
  if (watt || /energy saving|hemat daya|inverter|low voltage|160v/i.test(fullText)) {
    const wattLabel = watt ? (/watt|w$/i.test(watt.trim()) ? watt : `${watt} Watt`) : 'Hemat Daya';
    const hasLowVolt = /160v|low voltage|wide voltage/i.test(fullText);
    results.push({
      title: watt ? `Konsumsi Daya Ringan (${wattLabel}) untuk Listrik Lebih Hemat` : 'Teknologi Hemat Energi untuk Penggunaan Jangka Panjang',
      detail: `${watt ? `Dengan konsumsi daya sekitar ${wattLabel}, unit ini membantu menjaga tagihan listrik bulanan tetap terkendali` : 'Sistem kelistrikan dirancang efisien untuk pemakaian rutin setiap hari'}${hasLowVolt ? ' sekaligus tetap bekerja stabil meski tegangan listrik rumah sedang turun.' : '.'}`,
    });
  }

  // 3. Sistem Pendinginan / Performa Utama dari Fitur Resmi
  if (/defrost|no frost|cooling|pendingin|inverter|h-deo|fresh|fast freeze/i.test(fullText)) {
    const isSemiAuto = /semi-auto defrost/i.test(fullText);
    const isNoFrost = /no frost/i.test(fullText);
    results.push({
      title: isSemiAuto
        ? 'Perawatan Mudah dengan Sistem Semi-Auto Defrost'
        : isNoFrost
          ? 'Pendinginan Tanpa Bunga Es (No Frost)'
          : 'Sistem Pendinginan Stabil Menjaga Kesegaran Lebih Lama',
      detail: isSemiAuto
        ? 'Menjaga suhu dingin tetap optimal untuk kesegaran bahan makanan, serta memudahkan pencairan bunga es cukup dengan satu sentuhan tombol tanpa repot.'
        : isNoFrost
          ? 'Sirkulasi udara dingin menyebar merata ke setiap rak tanpa penumpukan bunga es, sehingga bahan makanan tetap segar dan siap diolah kapan saja.'
          : 'Mendukung performa kerja yang konsisten untuk menjaga kualitas bahan makanan maupun kenyamanan penggunaan keluarga setiap hari.',
    });
  } else if (/dolby|qled|4k|hdr|memc|hijab|quick wash|antibacterial|copper/i.test(fullText)) {
    results.push({
      title: 'Fitur Fungsional yang Memudahkan Aktivitas Rumah Tangga',
      detail: `Dilengkapi teknologi ${product.shortInfo || 'pilihan dari AQUA Elektronik'} yang dirancang agar pengoperasian lebih praktis, awet, dan nyaman digunakan seluruh anggota keluarga.`,
    });
  }

  // 4. Desain & Dimensi Ruangan
  if (dim || material || color || /design|desain|slim|ringkas/i.test(fullText)) {
    const descParts = [
      dim ? `dimensi ringkas (${dim})` : '',
      material ? `material ${material.toLowerCase()}` : '',
      color ? `sentuhan warna ${color}` : '',
    ].filter(Boolean);
    results.push({
      title: `Desain Modern${color ? ` Warna ${color}` : ''} yang Hemat Ruang`,
      detail: descParts.length > 0
        ? `Memadukan ${descParts.join(', ')} sehingga mudah ditempatkan di sudut ruangan tanpa memakan banyak tempat sekaligus mempercantik interior rumah.`
        : 'Tampilan bodi modern dan proporsional sehingga mudah menyatu dengan tata ruang rumah maupun area usaha.',
    });
  }

  // Fallback jika spesifikasi singkat
  if (results.length < 2 && product.shortInfo) {
    results.push({
      title: 'Fitur Unggulan Sesuai Kebutuhan Harian',
      detail: `Mengusung keunggulan ${product.shortInfo} untuk memberikan kemudahan pemakaian dan daya tahan andal sehari-hari.`,
    });
  }

  return results.slice(0, 4);
}

export function ProductDetailClient({ product, relatedProducts }: Props) {
  const images = product.galleryImages?.length ? product.galleryImages : product.imageUrl ? [product.imageUrl] : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const hasPrice = typeof product.price === 'number';
  const specs = product.specifications ?? [];

  const reasons = buildProductReasons(product);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <section className="border-b border-[#E5E5E5] py-8 sm:py-12">
          <Container>
            <Breadcrumb
              items={[
                { label: 'Beranda', href: '/' },
                { label: 'Katalog Produk', href: '/produk' },
                { label: product.categoryName, href: `/produk?kategori=${encodeURIComponent(product.categoryName)}` },
                { label: product.name },
              ]}
              className="mb-6"
            />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7]">
                  <SafeImage src={images[activeIdx]} alt={product.name} slotType="product" eyebrow={product.categoryName} label={product.model} ratioHint="4:3" />
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <button key={idx} type="button" onClick={() => setActiveIdx(idx)} className={`aspect-[4/3] overflow-hidden rounded-[6px] border bg-[#FAFAFA] ${activeIdx === idx ? 'border-[#0066B3] ring-1 ring-[#0066B3]' : 'border-[#E5E5E5]'}`}>
                      {images[idx] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={images[idx]} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-contain" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[10px] font-medium text-[#6B6B6B]">Foto {idx + 1}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2">
                  {product.badge && <Badge variant="aqua">{product.badge}</Badge>}
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">{product.categoryName} &bull; {product.model}</span>
                </div>
                <h1 className="mt-3 text-2xl font-bold leading-tight text-[#111111] sm:text-3xl lg:text-4xl">{product.name}</h1>
                <p className="mt-3 text-sm leading-relaxed text-[#6B6B6B] sm:text-base">{product.description}</p>
                <div className="mt-6 rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] p-4 sm:p-5">
                  {hasPrice ? (
                    <span className="text-2xl font-bold text-[#111111]">{formatRupiah(product.price as number)}</span>
                  ) : (
                    <p className="text-sm font-medium text-[#111111]">
                      Hubungi tim {STORE_SETTINGS.storeName} untuk informasi ketersediaan unit dan penawaran berlaku.
                    </p>
                  )}
                </div>

                <ul className="mt-6 space-y-2 text-sm text-[#6B6B6B]">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0066B3]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <WhatsAppButton
                    phone={STORE_SETTINGS.whatsappNumber}
                    size="lg"
                    fullWidth
                    message={`Halo, saya tertarik dengan AQUA ${product.name} (${product.model}). Boleh info harga promo, stok, dan cicilan?`}
                    label="Tanya Harga Promo & Stok Hari Ini"
                  />
                  <Link href="/pembiayaan" className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] hover:bg-[#111111] hover:text-white">
                    Info Pembiayaan
                  </Link>
                </div>

                <div className="mt-6 border-t border-[#E5E5E5] pt-4 text-xs text-[#6B6B6B]">
                  <p className="font-semibold text-[#111111]">{STORE_SETTINGS.storeName} &bull; {STORE_SETTINGS.address}</p>
                  <p className="mt-0.5">{STORE_SETTINGS.operationalHours}</p>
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
              <p className="mt-1.5 text-sm text-[#555555]">
                Disusun berdasarkan fitur dan spesifikasi resmi untuk membantu kebutuhan rumah tangga Anda secara praktis dan efisien.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {reasons.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#111111] sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#444444]">
                        {item.detail}
                      </p>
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
                  <dd className="font-semibold text-[#111111] sm:col-span-2">{product.categoryName} &bull; {product.model}</dd>
                </div>
                {specs.length > 0 ? specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-3 sm:px-6">
                    <dt className="font-medium text-[#6B6B6B]">{s.label}</dt>
                    <dd className="font-semibold text-[#111111] sm:col-span-2">{s.value}</dd>
                  </div>
                )) : (
                  <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-3 sm:px-6">
                    <dt className="font-medium text-[#6B6B6B]">Spesifikasi Detail</dt>
                    <dd className="text-[#6B6B6B] sm:col-span-2">Data spesifikasi teknis lengkap dikelola melalui admin showroom.</dd>
                  </div>
                )}
              </dl>
            </div>
          </Container>
        </section>

        {relatedProducts.length > 0 && (
          <section className="py-10 sm:py-14">
            <Container>
              <h2 className="mb-6 text-xl font-bold text-[#111111] sm:text-2xl">Produk Lain di Showroom</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
              </div>
            </Container>
          </section>
        )}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
