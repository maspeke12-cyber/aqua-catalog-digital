import React from 'react';
import Link from 'next/link';
import { ProductItem } from '@/types/showroom';
import { formatRupiah, getNumericPrice, hasDisplayPrice } from '@/lib/showroomConfig';
import { normalizeCategoryLabel } from '@/lib/catalogUtils';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/SafeImage';

interface ProductCardProps {
  product: ProductItem;
  onViewDetail?: (product: ProductItem) => void;
}

export function ProductCard({ product, onViewDetail }: ProductCardProps) {
  const hasPrice = typeof product.price === 'number' && product.price > 0;
  const hasPromoPrice =
    hasPrice &&
    typeof product.originalPrice === 'number' &&
    product.originalPrice > (product.price as number);
  const hasInstallment =
    typeof product.monthlyInstallment === 'number' &&
    product.monthlyInstallment > 0;
  const displayCategory = normalizeCategoryLabel(product.categoryName);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[8px] border border-[#E5E5E5] bg-white transition-colors duration-150 hover:border-[#111111]">
      <Link
        href={`/produk/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#F7F7F7]"
      >
        {product.badge && (
          <div className="absolute left-2 top-2 z-20 sm:left-3 sm:top-3">
            <Badge variant="aqua" className="px-1.5 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs">
              {product.badge}
            </Badge>
          </div>
        )}
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          slotType="product"
          eyebrow={displayCategory}
          label={product.model}
          ratioHint="4:3"
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
        <div>
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#6B6B6B] sm:text-[11px]">
            {displayCategory} &bull; {product.model}
          </p>
          <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-[#111111] sm:mt-1.5 sm:text-base">
            <Link href={`/produk/${product.slug}`} className="transition-colors hover:text-[#0066B3]">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-[#6B6B6B] sm:block">
            {product.shortInfo}
          </p>

          <div className="mt-2.5 border-t border-[#E5E5E5] pt-2.5 sm:mt-3 sm:pt-3">
            {hasPrice ? (
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#111111] sm:text-sm">
                  Estimasi {formatRupiah(product.price as number)}
                </p>
                {hasPromoPrice && (
                  <p className="text-[10px] text-[#6B6B6B] line-through sm:text-xs">
                    {formatRupiah(product.originalPrice as number)}
                  </p>
                )}
                {hasInstallment && (
                  <span className="inline-block rounded-[4px] border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 sm:px-2 sm:text-[11px]">
                    Cicilan &plusmn;{formatRupiah(product.monthlyInstallment as number)}/bln
                  </span>
                )}
              </div>
            ) : (
              hasDisplayPrice(product.price) || hasDisplayPrice(product.monthlyInstallment) ? (
            <div className="space-y-1">
              {hasDisplayPrice(product.originalPrice) &&
                getNumericPrice(product.originalPrice) > getNumericPrice(product.price) && (
                  <p className="text-[10px] text-[#6B6B6B] line-through sm:text-xs">
                    {formatRupiah(product.originalPrice!)}
                  </p>
                )}
              {hasDisplayPrice(product.price) && (
                <p className="text-xs font-bold text-neutral-950 sm:text-sm">
                  Estimasi {formatRupiah(product.price!)}
                </p>
              )}
              {hasDisplayPrice(product.monthlyInstallment) && (
                <span className="inline-block rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 sm:text-[11px]">
                  Cicilan &plusmn;{formatRupiah(product.monthlyInstallment!)}/bln
                </span>
              )}
            </div>
          ) : (
            <p className="text-[11px] font-semibold leading-snug text-[#16A34A] sm:text-xs">
              Cek Harga Promo &amp; Cicilan &bull; Chat WA
            </p>
          )
            )}
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          <Link
            href={`/produk/${product.slug}`}
            onClick={() => onViewDetail?.(product)}
            className="inline-flex min-h-[36px] w-full items-center justify-center rounded-[4px] border border-[#111111] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#111111] hover:text-white sm:min-h-[42px] sm:px-5 sm:text-sm"
          >
            Lihat Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
