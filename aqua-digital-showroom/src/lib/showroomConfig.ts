import { STORE_SETTINGS } from '@/data/homepageData';

export const DEFAULT_SALES_WHATSAPP = '6285823358480';

export const STORE_GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('CLEO ELECTRONICS by TIARA Jl. Dewi Sartika No.66-72, Kota Palu');

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getShowroomWhatsAppNumber(): string {
  const configured = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    STORE_SETTINGS.whatsappNumber ||
    DEFAULT_SALES_WHATSAPP
  ).trim();
  const digits = configured.replace(/\D/g, '');
  return digits || DEFAULT_SALES_WHATSAPP;
}

export function buildWhatsAppHref(phone?: string, message?: string): string {
  const raw = (phone || getShowroomWhatsAppNumber()).trim();
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  if (!digits) digits = DEFAULT_SALES_WHATSAPP;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildProductWhatsAppMessage(product: {
  name: string;
  model: string;
  price?: number;
}): string {
  const hasPrice = typeof product.price === 'number' && product.price > 0;
  const priceSegment = hasPrice ? ` (Estimasi ${formatRupiah(product.price as number)})` : '';
  return `Halo Kak Ridwan, saya lihat unit ${product.name} (${product.model}) di katalog website CLEO ELECTRONICS Palu${priceSegment}. Boleh info harga promo nett hari ini, ketersediaan stok, dan simulasi cicilannya?`;
}
