'use client';

import Image from 'next/image';
import { Button, Icon, Skeleton, Text } from '@kiichan/design-system';
import { ProductUnavailable } from '@/features/assistant/components/product-unavailable';
import { useHydratedProducts } from '@/features/assistant/hooks/use-hydrated-products';
import type { ProductSpotlightBlock } from '@/features/assistant/schema';
import { useFormatMoney } from '@/features/shell/hooks/use-format-money';
import type { Locale } from '@/i18n/types';

const DEFAULT_CTA_LABEL = 'View product';

interface AssistantProductSpotlightBlockProps {
  block: ProductSpotlightBlock;
  locale: Locale;
  onNavigate: (href: string) => void;
}

const SpotlightSkeleton = () => (
  <div className="flex flex-col gap-3 rounded-xl bg-primary-50/60 p-3">
    <Skeleton className="aspect-4/3 w-full rounded-lg" />
    <Skeleton className="h-5 w-2/3" />
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-9 w-28" />
  </div>
);

export const AssistantProductSpotlightBlock = ({
  block,
  locale,
  onNavigate,
}: AssistantProductSpotlightBlockProps) => {
  const { format } = useFormatMoney();
  const [entry] = useHydratedProducts([block.id]);

  if (!entry || entry.status === 'pending') {
    return <SpotlightSkeleton />;
  }

  if (entry.status === 'error') {
    return (
      <div className="rounded-xl bg-primary-50/60 p-3">
        <ProductUnavailable id={entry.id} />
      </div>
    );
  }

  const { product } = entry;
  const discount = Math.round(product.discountPercentage ?? 0);

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-primary-50/60 p-3">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-primary-100">
        <Image
          src={product.thumbnail}
          alt={product.title}
          fill
          sizes="(min-width: 640px) 360px, 90vw"
          className="object-contain"
        />
      </div>
      <div className="flex flex-col gap-1">
        {block.headline ? (
          <Text variant="caption" className="text-primary-700">
            {block.headline}
          </Text>
        ) : null}
        <Text variant="subtitle1" className="text-neutral-900">
          {product.title}
        </Text>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Text variant="body1" className="font-medium text-neutral-900">
            {format(product.price)}
          </Text>
          {discount > 0 ? (
            <Text variant="caption" className="text-success-600">
              -{discount}%
            </Text>
          ) : null}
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
      </div>
      {block.highlights && block.highlights.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {block.highlights.map((highlight, index) => (
            <li key={`${index}-${highlight}`} className="flex items-start gap-2">
              <Icon
                icon="mdi:check-circle"
                className="mt-0.5 h-4 w-4 shrink-0 text-success-600"
              />
              <Text variant="body2" className="text-neutral-800">
                {highlight}
              </Text>
            </li>
          ))}
        </ul>
      ) : null}
      <Button
        type="button"
        onClick={() => onNavigate(`/${locale}/products/${product.id}`)}
      >
        {block.ctaLabel ?? DEFAULT_CTA_LABEL}
      </Button>
    </div>
  );
};
