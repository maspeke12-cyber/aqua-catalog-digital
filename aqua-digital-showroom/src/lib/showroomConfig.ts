import { STORE_SETTINGS } from '@/data/homepageData';

export const DEFAULT_SALES_WHATSAPP = '6285823358480';

export const STORE_GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('CLEO ELECTRONICS by TIARA Jl. Dewi Sartika No.66-72, Kota Palu');

export function hasDisplayPrice(val?: number | string): boolean {
  if (typeof val === 'number') return val > 0;
  if (typeof val === 'string') return /[1-9]/.test(val.trim());
  return false;
}

export function getNumericPrice(val?: number | string): number {
  if (typeof val === 'number') return val > 0 ? val : 0;
  if (typeof val === 'string') {
    const clean = val.trim().replace(/^rp\s*/i, '').replace(/[.\s]/g, '').toLowerCase();
    if (/^[\dx]+$/.test(clean) && /[1-9]/.test(clean)) {
      return Number(clean.replace(/x/g, '0')) || 0;
    }
  }
  return 0;
}

export function formatRupiah(amount: number | string): string {
  if (typeof amount === 'number') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  const raw = String(amount || '').trim().replace(/^rp\s*/i, '').replace(/[.\s]/g, '');
  if (!raw) return '';
  if (/^\d+$/.test(raw)) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(raw));
  }
  if (/^[\dxX]+$/.test(raw)) {
    const grouped = raw.toLowerCase().replace(/\B(?=(?:[\dx]{3})+(?![\dx]))/g, '.');
    return `Rp ${grouped}`;
  }
  return /^rp/i.test(amount.trim()) ? amount.trim() : `Rp ${amount.trim()}`;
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
  price?: number | string;
}): string {
  const hasPrice = hasDisplayPrice(product.price);
  const priceSegment = hasPrice ? ` (Estimasi ${formatRupiah(product.price!)})` : '';
  return `Halo Kak Ridwan, saya lihat unit ${product.name} (${product.model}) di katalog website CLEO ELECTRONICS Palu${priceSegment}. Boleh info harga promo nett hari ini, ketersediaan stok, dan simulasi cicilannya?`;
}
