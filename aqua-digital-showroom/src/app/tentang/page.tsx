import type { Metadata } from 'next';
import Link from 'next/link';
import { STORE_SETTINGS } from '@/data/homepageData';
import {
  DEFAULT_SALES_WHATSAPP,
  STORE_GOOGLE_MAPS_URL,
} from '@/lib/showroomConfig';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Container } from '@/components/ui/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';

export const metadata: Metadata = {
  title: 'Tentang Brand AQUA Elektronik | CLEO ELECTRONICS by TIARA Palu',
  description:
    'Kenali keunggulan teknologi Jepang AQUA Elektronik, garansi resmi Indonesia, serta layanan showroom CLEO ELECTRONICS by TIARA di Kota Palu.',
};

const BRAND_PILLARS = [
  {
    number: '01',
    title: 'Warisan Teknologi & Standar Jepang',
    detail:
      'Berawal dari warisan rekayasa elektronik Jepang (SANYO Electric) yang bertransformasi menjadi AQUA Elektronik dan menjadi bagian dari Haier Group, setiap produk dirancang dengan standar ketahanan komponen yang teruji untuk pemakaian jangka panjang.',
  },
  {
    number: '02',
    title: 'Dirancang Khusus untuk Keluarga Indonesia',
    detail:
      'Mengusung filosofi Inspired Living dengan fitur yang menjawab kebutuhan rumah tangga di Indonesia—mulai dari teknologi Low Voltage agar unit tetap stabil saat tegangan listrik turun, bodi tahan karat, hingga fitur higienis seperti Hijab Mode dan Antibacterial.',
  },
  {
    number: '03',
    title: 'Garansi Resmi & Layanan Purna Jual Terjamin',
    detail:
      'Setiap unit dilengkapi kartu garansi resmi AQUA Elektronik Indonesia dengan dukungan teknisi dan jaringan layanan purna jual resmi, memberikan rasa aman bagi konsumen setelah pembelian.',
  },
  {
    number: '04',
    title: 'Inovasi Hemat Energi & Lini Produk Lengkap',
    detail:
      'Menghadirkan pilihan lengkap mulai dari Kulkas, Freezer & Showcase, Mesin Cuci, AC, Google TV, hingga peralatan rumah tangga dengan teknologi inverter dan konsumsi daya yang efisien.',
  },
];

const STORE_TRUST_POINTS = [
  'Unit 100% baru, tersegel pabrik, dan bergaransi resmi AQUA Elektronik Indonesia.',
  'Bisa cek fisik unit, ukuran kabin, dan fitur produk secara langsung di showroom Palu.',
  'Tersedia pembayaran tunai maupun cicilan resmi melalui Home Credit, Kredivo, dan Kredit Plus.',
  'Konsultasi langsung dengan Sales Promotor AQUA (Ridwan) untuk rekomendasi tipe terbaik & info promo aktif.',
];

export default function TentangPage() {
  const waMessage =
    'Halo Kak Ridwan, saya sudah membaca profil AQUA Elektronik di website katalog CLEO ELECTRONICS by TIARA Palu. Boleh bantu rekomendasikan produk yang sesuai kebutuhan saya?';

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <AnnouncementBar />
      <Header />
      <main className="flex-1">
        <section className="border-b border-[#E5E5E5] bg-[#FAFAFA] py-8 sm:py-14">
          <Container>
            <Breadcrumb
              items={[
                { label: 'Beranda', href: '/' },
                { label: 'Tentang AQUA Elektronik' },
              ]}
              className="mb-5"
            />
            <div className="max-w-3xl">
              <Badge variant="aqua">MEREK GLOBAL &bull; GARANSI RESMI INDONESIA</Badge>
              <h1 className="mt-3 text-2xl font-bold leading-tight text-[#111111] sm:text-4xl">
                Tentang Brand AQUA Elektronik
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#444444] sm:text-base">
                <strong>AQUA Elektronik</strong> adalah merek peralatan elektronik rumah tangga dengan warisan teknologi dan ketelitian kualitas Jepang yang kini menjadi bagian dari <strong>Haier Group</strong>—grup peralatan rumah tangga terbesar di dunia. Hadir di Indonesia dengan semangat <em>Inspired Living</em>, AQUA menghadirkan produk yang andal, hemat listrik, dan praktis untuk kebutuhan keluarga maupun usaha.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <WhatsAppButton
                  phone={DEFAULT_SALES_WHATSAPP}
                  size="lg"
                  message={waMessage}
                  label="Konsultasi Produk dengan Sales AQUA"
                />
                <Link
                  href="/produk"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[6px] border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                >
                  Jelajahi Katalog Produk
                </Link>
              </div>
            </div>
          </Container>
        </section>

        <section className="border-b border-[#E5E5E5] py-10 sm:py-14">
          <Container>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0066B3]">
                Mengapa Memilih AQUA Elektronik
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#111111] sm:text-2xl">
                4 Pilar Kualitas &amp; Kepercayaan Konsumen
              </h2>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {BRAND_PILLARS.map((item) => (
                <div
                  key={item.number}
                  className="rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6"
                >
                  <span className="inline-flex rounded-[4px] bg-[#0066B3]/10 px-2.5 py-1 text-xs font-bold text-[#0066B3]">
                    {item.number}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[#111111] sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#444444]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        <section className="bg-[#F7F7F7] py-10 sm:py-14">
          <Container>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0066B3]">
                  Showroom Resmi di Kota Palu
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#111111] sm:text-2xl">
                  Belanja Aman di {STORE_SETTINGS.storeName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#444444]">
                  Untuk memastikan Anda mendapatkan unit asli dengan perlindungan garansi pabrik penuh, seluruh koleksi AQUA Elektronik tersedia langsung di gerai kami di Kota Palu dengan pendampingan konsultasi sebelum maupun sesudah pembelian.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-[#111111]">
                  {STORE_TRUST_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0066B3]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[8px] border border-[#E5E5E5] bg-white p-5 sm:p-6 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0066B3]">
                  Kunjungi Gerai &amp; Cek Unit Langsung
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#111111]">
                  {STORE_SETTINGS.storeName}
                </h3>
                <p className="mt-1.5 text-sm text-[#444444]">
                  {STORE_SETTINGS.address}
                </p>
                <p className="mt-1 text-xs text-[#6B6B6B]">
                  {STORE_SETTINGS.operationalHours}
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <WhatsAppButton
                    phone={DEFAULT_SALES_WHATSAPP}
                    fullWidth
                    message={waMessage}
                    label="Chat Sales AQUA (Ridwan)"
                  />
                  <a
                    href={STORE_GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-xs font-semibold text-[#0066B3] transition hover:border-[#0066B3] hover:bg-[#F0F7FC]"
                  >
                    Buka Lokasi Gerai di Google Maps &rarr;
                  </a>
                </div>
              </div>
            </div>
          </Container>
        </section>
      </main>
      <Footer />
    </div>
  );
}
