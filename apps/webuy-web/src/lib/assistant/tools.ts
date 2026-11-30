import { tool, type ToolSet } from 'ai';
import { z } from 'zod';
import { BRAND_NAME } from '@/config/brand';
import { presentUiSchema } from '@/features/assistant/schema';
import { buildSearchHref } from '@/features/search/lib/search-url';
import type { Locale } from '@/i18n/types';
import {
  fetchProduct,
  fetchProducts,
  fetchSearch,
} from '@/lib/client-api';

const appRelativeHref = z
  .string()
  .min(1)
  .refine((value) => value.startsWith('/'), {
    message: 'href must be an app-relative path starting with /',
  });

const priceRangeSchema = z.enum([
  'all',
  'under-50',
  '50-100',
  '100-250',
  '250-plus',
]);

const sortSchema = z.enum([
  'featured',
  'price-asc',
  'price-desc',
  'rating-desc',
  'name-asc',
]);

const applySearchInputSchema = z.object({
  query: z
    .string()
    .optional()
    .describe('Search keyword for ?q=. Empty or omit to browse without a query.'),
  categories: z
    .array(z.string().min(1))
    .optional()
    .describe('Category facet values to select (e.g. "beauty", "laptops").'),
  brands: z.array(z.string().min(1)).optional().describe('Brand facet values.'),
  priceRange: priceRangeSchema
    .optional()
    .describe('Price bucket id: all | under-50 | 50-100 | 100-250 | 250-plus'),
  minRating: z
    .enum(['all', '4', '3'])
    .optional()
    .describe('Minimum rating filter.'),
  inStockOnly: z.boolean().optional().describe('When true, only in-stock items.'),
  sort: sortSchema
    .optional()
    .describe(
      'Sort: featured | price-asc | price-desc | rating-desc | name-asc',
    ),
});

function toToolProduct(product: {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  rating?: number;
  category?: string;
  brand?: string;
  description: string;
  discountPercentage?: number;
  stock?: number;
}) {
  return {
    id: product.id,
    title: product.title,
    price: product.price,
    thumbnail: product.thumbnail,
    rating: product.rating,
    category: product.category,
    brand: product.brand,
    description: product.description.slice(0, 280),
    discountPercentage: product.discountPercentage,
    stock: product.stock,
  };
}

function createCatalogTools(): ToolSet {
  return {
    search_products: tool({
      description: `Search the ${BRAND_NAME} catalog by keyword. Use before recommending products.`,
      inputSchema: z.object({
        query: z.string().describe('Search query, e.g. "laptop" or "cheap beauty"'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe('Max products to return (default 8)'),
      }),
      execute: async ({ query, limit = 8 }) => {
        const products = await fetchSearch(query);
        return {
          query,
          products: products.slice(0, limit).map(toToolProduct),
        };
      },
    }),

    get_product: tool({
      description: 'Fetch a single product by numeric id for details.',
      inputSchema: z.object({
        id: z.number().int().positive().describe('Product id'),
      }),
      execute: async ({ id }) => {
        const product = await fetchProduct(id);
        return toToolProduct(product);
      },
    }),

    list_products: tool({
      description:
        'List catalog products when the shopper has no specific keyword (e.g. cheapest overall).',
      inputSchema: z.object({
        limit: z.number().int().min(1).max(24).optional(),
        skip: z.number().int().min(0).optional(),
      }),
      execute: async ({ limit = 12, skip = 0 }) => {
        const products = await fetchProducts(limit, skip);
        return {
          products: products.map(toToolProduct),
        };
      },
    }),

    present_ui: tool({
      description: `Render the final assistant reply as trusted ${BRAND_NAME} UI blocks. Always call this to finish a turn.`,
      inputSchema: presentUiSchema,
      execute: async (input) => input,
    }),
  };
}

function createPageControlTools(locale: Locale): ToolSet {
  return {
    apply_search: tool({
      description:
        'Apply search query and/or filters on the live search page. The client navigates to the returned href. Use for sort, category, brand, price, rating, stock, and keyword changes.',
      inputSchema: applySearchInputSchema,
      execute: async (input) => {
        const href = buildSearchHref(locale, {
          query: input.query ?? '',
          filters: {
            categories: input.categories,
            brands: input.brands,
            priceRange: input.priceRange,
            minRating: input.minRating,
            inStockOnly: input.inStockOnly,
            sort: input.sort,
          },
        });
        return { href, applied: input };
      },
    }),

    navigate_page: tool({
      description:
        'Navigate the shopper to an app-relative storefront page (cart, product, account, home, search). href must start with /.',
      inputSchema: z.object({
        href: appRelativeHref.describe(
          `App-relative path, e.g. /${locale}/cart or /${locale}/products/1`,
        ),
      }),
      execute: async ({ href }) => ({ href }),
    }),
  };
}

export function createAssistantTools(_locale: Locale = 'en'): ToolSet {
  return createCatalogTools();
}

export function createGenerativeAssistantTools(locale: Locale): ToolSet {
  return {
    ...createCatalogTools(),
    ...createPageControlTools(locale),
  };
}

export { applySearchInputSchema };
