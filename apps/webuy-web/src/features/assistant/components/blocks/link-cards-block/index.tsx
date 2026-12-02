'use client';

import { Icon, Text } from '@kiichan/design-system';
import type { LinkCardIcon, LinkCardsBlock } from '@/features/assistant/schema';

const ICON_BY_NAME: Record<LinkCardIcon, string> = {
  category: 'mdi:shape-outline',
  search: 'mdi:magnify',
  cart: 'mdi:cart-outline',
  wishlist: 'mdi:heart-outline',
  orders: 'mdi:package-variant-closed',
  account: 'mdi:account-outline',
  deals: 'mdi:tag-outline',
  gift: 'mdi:gift-outline',
  shipping: 'mdi:truck-delivery-outline',
  home: 'mdi:home-outline',
};

const DEFAULT_ICON: LinkCardIcon = 'category';

interface AssistantLinkCardsBlockProps {
  block: LinkCardsBlock;
  onNavigate: (href: string) => void;
}

export const AssistantLinkCardsBlock = ({
  block,
  onNavigate,
}: AssistantLinkCardsBlockProps) => {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {block.items.map((item) => (
        <li key={`${item.href}-${item.title}`} className="flex">
          <button
            type="button"
            onClick={() => onNavigate(item.href)}
            className="flex w-full flex-col items-start gap-2 rounded-xl bg-primary-50/60 p-3 text-left"
          >
            <Icon
              icon={ICON_BY_NAME[item.icon ?? DEFAULT_ICON]}
              className="h-5 w-5 text-primary"
            />
            <div className="flex flex-col gap-0.5">
              <Text variant="subtitle2" className="text-neutral-900">
                {item.title}
              </Text>
              {item.description ? (
                <Text
                  variant="caption"
                  className="line-clamp-2 text-neutral-600"
                >
                  {item.description}
                </Text>
              ) : null}
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};
