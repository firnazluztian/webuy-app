'use client';

import type { UIMessage } from 'ai';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
const PAGE_CONTROL_TOOL_TYPES = new Set([
  'tool-apply_search',
  'tool-navigate_page',
]);

interface PageControlOutput {
  href?: string;
}

function readHref(output: unknown): string | null {
  if (!output || typeof output !== 'object') {
    return null;
  }
  const href = (output as PageControlOutput).href;
  if (typeof href !== 'string' || !href.startsWith('/')) {
    return null;
  }
  return href;
}

function collectReadyHrefs(messages: UIMessage[]): { id: string; href: string }[] {
  const results: { id: string; href: string }[] = [];

  for (const message of messages) {
    if (message.role !== 'assistant') {
      continue;
    }
    for (const part of message.parts) {
      if (!PAGE_CONTROL_TOOL_TYPES.has(part.type)) {
        continue;
      }
      if (!('state' in part) || part.state !== 'output-available') {
        continue;
      }
      if (!('toolCallId' in part) || typeof part.toolCallId !== 'string') {
        continue;
      }
      const href = 'output' in part ? readHref(part.output) : null;
      if (!href) {
        continue;
      }
      results.push({ id: part.toolCallId, href });
    }
  }

  return results;
}

interface UsePageControlEffectsOptions {
  enabled: boolean;
  messages: UIMessage[];
}

/**
 * Executes generative apply_search / navigate_page tool outputs once each.
 * Keeps the assistant panel open so the shopper can see the page update.
 */
export function usePageControlEffects({
  enabled,
  messages,
}: UsePageControlEffectsOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const executedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const ready = collectReadyHrefs(messages);
    for (const { id, href } of ready) {
      if (executedIdsRef.current.has(id)) {
        continue;
      }
      executedIdsRef.current.add(id);

      const [targetPath] = href.split('?');
      const onSamePath = targetPath === pathname;
      if (onSamePath) {
        router.replace(href, { scroll: false });
      } else {
        router.push(href);
      }
    }
  }, [enabled, messages, pathname, router]);
}
