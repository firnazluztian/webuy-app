'use client';

import { ProductMiniCard } from '@/features/assistant/components/product-mini-card';
import { useHydratedProducts } from '@/features/assistant/hooks/use-hydrated-products';
import type { ProductCarouselBlock } from '@/features/assistant/schema';
import type { Locale } from '@/i18n/types';

interface AssistantProductCarouselBlockProps {
  block: ProductCarouselBlock;
  locale: Locale;
  onNavigate: (href: string) => void;
}

export const AssistantProductCarouselBlock = ({
  block,
  locale,
  onNavigate,
}: AssistantProductCarouselBlockProps) => {
  const hydrated = useHydratedProducts(block.products.map((item) => item.id));

  return (
    <ul className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-1">
      {block.products.map((item, index) => {
        const entry = hydrated[index];

        return (
          <li key={item.id} className="w-36 shrink-0 snap-start">
            {entry ? (
              <ProductMiniCard
                item={entry}
                locale={locale}
                badge={item.badge}
                onNavigate={onNavigate}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};
