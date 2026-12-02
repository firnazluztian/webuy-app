'use client';

import { AssistantAccordionBlock } from '@/features/assistant/components/blocks/accordion-block';
import { AssistantButtonBlock } from '@/features/assistant/components/blocks/button-block';
import { AssistantCalloutBlock } from '@/features/assistant/components/blocks/callout-block';
import { AssistantChipsBlock } from '@/features/assistant/components/blocks/chips-block';
import { AssistantHeadingBlock } from '@/features/assistant/components/blocks/heading-block';
import { AssistantKeyValueBlock } from '@/features/assistant/components/blocks/key-value-block';
import { AssistantLinkCardsBlock } from '@/features/assistant/components/blocks/link-cards-block';
import { AssistantListBlock } from '@/features/assistant/components/blocks/list-block';
import { AssistantProductCardsBlock } from '@/features/assistant/components/blocks/product-cards-block';
import { AssistantProductCarouselBlock } from '@/features/assistant/components/blocks/product-carousel-block';
import { AssistantProductCompareBlock } from '@/features/assistant/components/blocks/product-compare-block';
import { AssistantProductSpotlightBlock } from '@/features/assistant/components/blocks/product-spotlight-block';
import { AssistantProsConsBlock } from '@/features/assistant/components/blocks/pros-cons-block';
import { AssistantTextBlock } from '@/features/assistant/components/blocks/text-block';
import type { UiBlock } from '@/features/assistant/schema';
import type { Locale } from '@/i18n/types';

interface UiBlockRendererProps {
  blocks: UiBlock[];
  locale: Locale;
  onNavigate: (href: string) => void;
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

function blockKey(block: UiBlock, index: number): string {
  switch (block.type) {
    case 'text':
      return `text-${index}-${block.content.slice(0, 24)}`;
    case 'button':
      return `button-${index}-${block.label}`;
    case 'productCards':
      return `products-${block.products.map((product) => product.id).join('-')}`;
    case 'accordion':
      return `accordion-${index}-${block.items.length}`;
    case 'chips':
      return `chips-${index}-${block.items.map((item) => item.label).join('-')}`;
    case 'heading':
      return `heading-${index}-${block.content.slice(0, 24)}`;
    case 'callout':
      return `callout-${index}-${block.content.slice(0, 24)}`;
    case 'list':
      return `list-${index}-${block.items.length}`;
    case 'prosCons':
      return `pros-cons-${index}-${block.pros.length}-${block.cons.length}`;
    case 'keyValue':
      return `key-value-${index}-${block.items.length}`;
    case 'productSpotlight':
      return `spotlight-${index}-${block.id}`;
    case 'productCarousel':
      return `carousel-${index}-${block.products.map((product) => product.id).join('-')}`;
    case 'productCompare':
      return `compare-${index}-${block.products.map((product) => product.id).join('-')}`;
    case 'linkCards':
      return `link-cards-${index}-${block.items.map((item) => item.href).join('-')}`;
    default:
      return `block-${index}`;
  }
}

export const UiBlockRenderer = ({
  blocks,
  locale,
  onNavigate,
  onSendMessage,
  disabled = false,
}: UiBlockRendererProps) => {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, index) => {
        const key = blockKey(block, index);

        switch (block.type) {
          case 'text':
            return <AssistantTextBlock key={key} block={block} />;
          case 'button':
            return (
              <AssistantButtonBlock
                key={key}
                block={block}
                onNavigate={onNavigate}
                onSendMessage={onSendMessage}
              />
            );
          case 'productCards':
            return (
              <AssistantProductCardsBlock
                key={key}
                block={block}
                locale={locale}
                onNavigate={onNavigate}
              />
            );
          case 'accordion':
            return <AssistantAccordionBlock key={key} block={block} />;
          case 'chips':
            return (
              <AssistantChipsBlock
                key={key}
                block={block}
                onSendMessage={onSendMessage}
                disabled={disabled}
              />
            );
          case 'heading':
            return <AssistantHeadingBlock key={key} block={block} />;
          case 'callout':
            return <AssistantCalloutBlock key={key} block={block} />;
          case 'list':
            return <AssistantListBlock key={key} block={block} />;
          case 'prosCons':
            return <AssistantProsConsBlock key={key} block={block} />;
          case 'keyValue':
            return <AssistantKeyValueBlock key={key} block={block} />;
          case 'productSpotlight':
            return (
              <AssistantProductSpotlightBlock
                key={key}
                block={block}
                locale={locale}
                onNavigate={onNavigate}
              />
            );
          case 'productCarousel':
            return (
              <AssistantProductCarouselBlock
                key={key}
                block={block}
                locale={locale}
                onNavigate={onNavigate}
              />
            );
          case 'productCompare':
            return (
              <AssistantProductCompareBlock
                key={key}
                block={block}
                locale={locale}
                onNavigate={onNavigate}
              />
            );
          case 'linkCards':
            return (
              <AssistantLinkCardsBlock
                key={key}
                block={block}
                onNavigate={onNavigate}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
};
