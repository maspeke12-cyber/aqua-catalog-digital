import React from 'react';
import { PromoItem } from '@/types/showroom';
import { DEFAULT_SALES_WHATSAPP } from '@/lib/showroomConfig';
import { Badge } from '@/components/ui/Badge';
import { WhatsAppButton } from '@/components/ui/WhatsAppButton';
import { SafeImage } from '@/components/ui/SafeImage';

interface PromoCardProps {
  promo: PromoItem;
  onSelectPromo?: (promo: PromoItem) => void;
}

export function PromoCard({ promo }: PromoCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-white">
      <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F7F7F7]">
        {promo.posterUrl ? (
          <SafeImage
            src={promo.posterUrl}
            alt={promo.title}
            slotType="promo-poster"
            eyebrow={promo.label}
            label={promo.title}
            ratioHint="16:9"
            className="h-full w-full"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="dark">{promo.label}</Badge>
            <span className="text-xs font-medium text-[#0066B3]">
              {promo.period}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold leading-snug text-[#111111] sm:text-xl">
            {promo.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
            {promo.description}
          </p>
        </div>

        <div className="mt-6">
          <WhatsAppButton
            phone={DEFAULT_SALES_WHATSAPP}
            size="md"
            fullWidth
            message={`Halo Kak Ridwan, saya melihat info promo "${promo.title}" di katalog website CLEO ELECTRONICS Palu. Boleh info detail promo dan stok unit yang ikut program ini?`}
            label="Tanya Promo Ini via WhatsApp"
          />
        </div>
      </div>
    </article>
  );
}
