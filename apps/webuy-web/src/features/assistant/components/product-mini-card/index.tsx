'use client';

import Image from 'next/image';
import { Badge, Icon, Skeleton, Text } from '@kiichan/design-system';
import { ProductUnavailable } from '@/features/assistant/components/product-unavailable';
import type { HydratedProduct } from '@/features/assistant/hooks/use-hydrated-products';
import { useFormatMoney } from '@/features/shell/hooks/use-format-money';
import type { Locale } from '@/i18n/types';

interface ProductMiniCardProps {
  item: HydratedProduct;
  locale: Locale;
  badge?: string;
  onNavigate: (href: string) => void;
}

/** Compact vertical product tile. Parent decides the width. */
export const ProductMiniCard = ({
  item,
  locale,
  badge,
  onNavigate,
}: ProductMiniCardProps) => {
  const { format } = useFormatMoney();

  if (item.status === 'pending') {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="aspect-square w-full rounded-lg" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    );
  }

  if (item.status === 'error') {
    return <ProductUnavailable id={item.id} />;
  }

  const { product } = item;
  const discount = Math.round(product.discountPercentage ?? 0);

  return (
    <button
      type="button"
      onClick={() => onNavigate(`/${locale}/products/${product.id}`)}
      className="flex w-full flex-col gap-2 text-left"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-primary-100">
        <Image
          src={product.thumbnail}
          alt={product.title}
          fill
          sizes="160px"
          className="object-cover"
        />
        {badge ? (
          <Badge variant="primary" className="absolute left-2 top-2">
            {badge}
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-col gap-0.5">
        <Text variant="subtitle2" className="line-clamp-2 text-neutral-900">
          {product.title}
        </Text>
        <Text variant="body2" className="font-medium text-neutral-900">
          {format(product.price)}
          {discount > 0 ? (
            <span className="ml-1.5 text-success-600">-{discount}%</span>
          ) : null}
        </Text>
        {product.rating != null ? (
          <Text
            variant="caption"
            className="flex items-center gap-1 text-neutral-600"
          >
            <Icon icon="mdi:star" className="h-3.5 w-3.5 text-primary" />
            {product.rating}
          </Text>
        ) : null}
      </div>
    </button>
  );
};
