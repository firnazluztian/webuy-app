import { z } from 'zod';

const appRelativeHref = z
  .string()
  .min(1)
  .refine((value) => value.startsWith('/'), {
    message: 'href must be an app-relative path starting with /',
  });

export const navigateActionSchema = z.object({
  kind: z.literal('navigate'),
  href: appRelativeHref,
});

export const sendMessageActionSchema = z.object({
  kind: z.literal('sendMessage'),
  message: z.string().min(1),
});

export const buttonActionSchema = z.discriminatedUnion('kind', [
  navigateActionSchema,
  sendMessageActionSchema,
]);

export const textBlockSchema = z.object({
  type: z.literal('text'),
  content: z.string().min(1),
});

export const buttonBlockSchema = z.object({
  type: z.literal('button'),
  label: z.string().min(1),
  action: buttonActionSchema,
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost']).optional(),
});

/** Agent only supplies catalog ids (+ optional reason). The client hydrates media/price. */
export const productSuggestionSchema = z.object({
  id: z.number().int().positive(),
  reason: z.string().optional(),
});

export const productCardsBlockSchema = z.object({
  type: z.literal('productCards'),
  products: z.array(productSuggestionSchema).min(1).max(6),
});

export const accordionBlockSchema = z.object({
  type: z.literal('accordion'),
  items: z
    .array(
      z.object({
        title: z.string().min(1),
        content: z.string().min(1),
      }),
    )
    .min(1)
    .max(8),
});

export const chipsBlockSchema = z.object({
  type: z.literal('chips'),
  items: z
    .array(
      z.object({
        label: z.string().min(1),
        message: z.string().min(1),
      }),
    )
    .min(1)
    .max(8),
});

/** Section title that gives long answers visual structure. */
export const headingBlockSchema = z.object({
  type: z.literal('heading'),
  content: z.string().min(1),
  subtitle: z.string().min(1).optional(),
});

export const CALLOUT_TONES = ['info', 'tip', 'success', 'warning'] as const;

/** Highlighted note: deals, stock/delivery caveats, shopping tips. */
export const calloutBlockSchema = z.object({
  type: z.literal('callout'),
  tone: z.enum(CALLOUT_TONES).optional(),
  title: z.string().min(1).optional(),
  content: z.string().min(1),
});

export const LIST_STYLES = ['bullet', 'numbered', 'check'] as const;

/** Short scannable lines: steps (numbered), criteria (check), notes (bullet). */
export const listBlockSchema = z.object({
  type: z.literal('list'),
  style: z.enum(LIST_STYLES).optional(),
  items: z.array(z.string().min(1)).min(1).max(10),
});

/** Verdict block. Titles are model-supplied so they follow the shopper's language. */
export const prosConsBlockSchema = z.object({
  type: z.literal('prosCons'),
  prosTitle: z.string().min(1).optional(),
  consTitle: z.string().min(1).optional(),
  pros: z.array(z.string().min(1)).max(5),
  cons: z.array(z.string().min(1)).max(5),
});

/** Label/value facts: specs, delivery info, price breakdown. */
export const keyValueBlockSchema = z.object({
  type: z.literal('keyValue'),
  title: z.string().min(1).optional(),
  items: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      }),
    )
    .min(1)
    .max(10),
});

/** Catalog id plus an optional short ribbon, e.g. "Best value". */
export const productRefSchema = z.object({
  id: z.number().int().positive(),
  badge: z.string().min(1).max(24).optional(),
});

/** One hero product with a headline and selling points. */
export const productSpotlightBlockSchema = z.object({
  type: z.literal('productSpotlight'),
  id: z.number().int().positive(),
  headline: z.string().min(1).optional(),
  highlights: z.array(z.string().min(1)).max(4).optional(),
  ctaLabel: z.string().min(1).optional(),
});

/** Horizontal strip for browsing many picks without a tall card stack. */
export const productCarouselBlockSchema = z.object({
  type: z.literal('productCarousel'),
  products: z.array(productRefSchema).min(2).max(12),
});

/**
 * Side-by-side comparison. Header (image/title/price/rating) is hydrated from the
 * catalog; `rows` carry the model's attribute copy, one value per product in order.
 */
export const productCompareBlockSchema = z.object({
  type: z.literal('productCompare'),
  products: z.array(productRefSchema).min(2).max(4),
  rows: z
    .array(
      z.object({
        label: z.string().min(1),
        values: z.array(z.string()).min(1).max(4),
      }),
    )
    .max(8),
});

/** Curated icon ids so the model can't request arbitrary icon names. */
export const LINK_CARD_ICONS = [
  'category',
  'search',
  'cart',
  'wishlist',
  'orders',
  'account',
  'deals',
  'gift',
  'shipping',
  'home',
] as const;

/** Navigation tiles: browse categories, jump to account pages, curated searches. */
export const linkCardsBlockSchema = z.object({
  type: z.literal('linkCards'),
  items: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(1).optional(),
        href: appRelativeHref,
        icon: z.enum(LINK_CARD_ICONS).optional(),
      }),
    )
    .min(1)
    .max(6),
});

export const uiBlockSchema = z.discriminatedUnion('type', [
  textBlockSchema,
  buttonBlockSchema,
  productCardsBlockSchema,
  accordionBlockSchema,
  chipsBlockSchema,
  headingBlockSchema,
  calloutBlockSchema,
  listBlockSchema,
  prosConsBlockSchema,
  keyValueBlockSchema,
  productSpotlightBlockSchema,
  productCarouselBlockSchema,
  productCompareBlockSchema,
  linkCardsBlockSchema,
]);

export const presentUiSchema = z.object({
  blocks: z.array(uiBlockSchema).min(1).max(20),
});

export type NavigateAction = z.infer<typeof navigateActionSchema>;
export type SendMessageAction = z.infer<typeof sendMessageActionSchema>;
export type ButtonAction = z.infer<typeof buttonActionSchema>;
export type TextBlock = z.infer<typeof textBlockSchema>;
export type ButtonBlock = z.infer<typeof buttonBlockSchema>;
export type ProductSuggestion = z.infer<typeof productSuggestionSchema>;
export type ProductCardsBlock = z.infer<typeof productCardsBlockSchema>;
export type AccordionBlock = z.infer<typeof accordionBlockSchema>;
export type ChipsBlock = z.infer<typeof chipsBlockSchema>;
export type HeadingBlock = z.infer<typeof headingBlockSchema>;
export type CalloutBlock = z.infer<typeof calloutBlockSchema>;
export type CalloutTone = (typeof CALLOUT_TONES)[number];
export type ListBlock = z.infer<typeof listBlockSchema>;
export type ListStyle = (typeof LIST_STYLES)[number];
export type ProsConsBlock = z.infer<typeof prosConsBlockSchema>;
export type KeyValueBlock = z.infer<typeof keyValueBlockSchema>;
export type ProductRef = z.infer<typeof productRefSchema>;
export type ProductSpotlightBlock = z.infer<typeof productSpotlightBlockSchema>;
export type ProductCarouselBlock = z.infer<typeof productCarouselBlockSchema>;
export type ProductCompareBlock = z.infer<typeof productCompareBlockSchema>;
export type LinkCardsBlock = z.infer<typeof linkCardsBlockSchema>;
export type LinkCardIcon = (typeof LINK_CARD_ICONS)[number];
export type UiBlock = z.infer<typeof uiBlockSchema>;
export type PresentUiPayload = z.infer<typeof presentUiSchema>;

export function parsePresentUi(raw: unknown): PresentUiPayload | null {
  const result = presentUiSchema.safeParse(raw);
  return result.success ? result.data : null;
}

export function parseUiBlocks(raw: unknown): UiBlock[] {
  return parsePresentUi(raw)?.blocks ?? [];
}
