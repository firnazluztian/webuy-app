import type { AssistantClientContext } from '@/features/assistant/types';

/** Same breakpoint the assistant FAB uses to switch popover ↔ dialog layout. */
export const DESKTOP_MEDIA_QUERY = '(min-width: 640px)';

/** Read at send time (not render time) so rotation/resizes are always current. */
export function getAssistantClientContext(): AssistantClientContext {
  return {
    platform: window.matchMedia(DESKTOP_MEDIA_QUERY).matches ? 'web' : 'mobile',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
