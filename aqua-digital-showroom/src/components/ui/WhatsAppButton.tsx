import React from 'react';
import { buildWhatsAppHref, DEFAULT_SALES_WHATSAPP } from '@/lib/showroomConfig';

interface Props {
  phone?: string;
  message?: string;
  label?: string;
  variant?: 'primary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export function WhatsAppButton({
  phone = DEFAULT_SALES_WHATSAPP,
  message = 'Halo Kak Ridwan (Sales AQUA - CLEO ELECTRONICS by TIARA), saya melihat katalog digital dan ingin berkonsultasi mengenai produk AQUA Elektronik.',
  label = 'Konsultasi via WhatsApp',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: Props) {
  const href = buildWhatsAppHref(phone, message);
  const sizeCls =
    size === 'lg'
      ? 'min-h-[46px] px-5 text-sm'
      : size === 'sm'
        ? 'min-h-[36px] px-3 text-xs'
        : 'min-h-[42px] px-4 text-sm';
  const colorCls =
    variant === 'outline'
      ? 'border border-[#16A34A] bg-white text-[#16A34A] hover:bg-[#16A34A] hover:text-white'
      : 'bg-[#16A34A] text-white hover:bg-[#15803D] shadow-sm';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] font-semibold transition-colors ${sizeCls} ${colorCls} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      <span>{label}</span>
    </a>
  );
}
