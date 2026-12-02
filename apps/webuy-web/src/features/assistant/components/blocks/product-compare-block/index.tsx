'use client';

import { Text } from '@kiichan/design-system';
import { ProductMiniCard } from '@/features/assistant/components/product-mini-card';
import { useHydratedProducts } from '@/features/assistant/hooks/use-hydrated-products';
import type { ProductCompareBlock } from '@/features/assistant/schema';
import type { Locale } from '@/i18n/types';

const MISSING_VALUE = '—';

interface AssistantProductCompareBlockProps {
  block: ProductCompareBlock;
  locale: Locale;
  onNavigate: (href: string) => void;
}

export const AssistantProductCompareBlock = ({
  block,
  locale,
  onNavigate,
}: AssistantProductCompareBlockProps) => {
  const hydrated = useHydratedProducts(block.products.map((item) => item.id));

  return (
    <div className="overflow-x-auto rounded-xl bg-primary-50/60 p-3">
      <table className="w-full min-w-max border-separate border-spacing-x-3 border-spacing-y-2 text-left">
        <thead>
          <tr>
            <td className="w-20" />
            {block.products.map((item, index) => {
              const entry = hydrated[index];

              return (
                <th
                  key={item.id}
                  scope="col"
                  className="w-36 min-w-36 align-top font-normal"
                >
                  {entry ? (
                    <ProductMiniCard
                      item={entry}
                      locale={locale}
                      badge={item.badge}
                      onNavigate={onNavigate}
                    />
                  ) : null}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr key={`${rowIndex}-${row.label}`}>
              <th scope="row" className="align-top font-normal">
                <Text variant="caption" className="text-neutral-600">
                  {row.label}
                </Text>
              </th>
              {block.products.map((item, columnIndex) => (
                <td key={item.id} className="align-top">
                  <Text variant="body2" className="text-neutral-900">
                    {row.values[columnIndex] || MISSING_VALUE}
                  </Text>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
