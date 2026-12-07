import { CAMPAIGNS, type Campaign } from '@/config/campaigns';
import {
  isAssistantPlatform,
  type AssistantClientContext,
} from '@/features/assistant/types';

const FALLBACK_TIME_ZONE = 'UTC';
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/**
 * Normalizes untrusted client input. Unknown platform → "web"; invalid IANA
 * zone → UTC. The zone is round-tripped through Intl, so only a real zone
 * name can ever reach the prompt.
 */
export function parseClientContext(raw: unknown): AssistantClientContext {
  const input = (raw ?? {}) as Partial<Record<keyof AssistantClientContext, unknown>>;
  const platform = isAssistantPlatform(input.platform) ? input.platform : 'web';

  let timeZone = FALLBACK_TIME_ZONE;
  if (typeof input.timeZone === 'string') {
    try {
      timeZone = new Intl.DateTimeFormat('en-US', {
        timeZone: input.timeZone,
      }).resolvedOptions().timeZone;
    } catch {
      timeZone = FALLBACK_TIME_ZONE;
    }
  }

  return { platform, timeZone };
}

function formatLocalNow(now: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(now);
}

function formatRemaining(ms: number): string {
  if (ms >= DAY_MS) {
    return `${Math.round(ms / DAY_MS)} day(s)`;
  }
  if (ms >= HOUR_MS) {
    return `about ${Math.round(ms / HOUR_MS)} hour(s)`;
  }
  return `${Math.max(1, Math.round(ms / MINUTE_MS))} minute(s)`;
}

function describeLiveCampaign(campaign: Campaign, now: Date): string | null {
  const nowMs = now.getTime();
  const startsAt = Date.parse(campaign.startsAt);
  const endsAt = Date.parse(campaign.endsAt);
  if (Number.isNaN(startsAt) || Number.isNaN(endsAt)) {
    return null;
  }
  if (nowMs < startsAt || nowMs >= endsAt) {
    return null;
  }
  return `- ${campaign.name}: ends in ${formatRemaining(endsAt - nowMs)}`;
}

const PLATFORM_GUIDANCE: Record<AssistantClientContext['platform'], string> = {
  web: 'The shopper is on the desktop/web layout. Wider blocks (productCompare, productCarousel) work well.',
  mobile:
    'The shopper is on a mobile/small-screen layout. Keep replies short and scannable; prefer productCards or a carousel over wide comparisons (max 3 products in productCompare).',
};

/**
 * Per-request facts appended to the system prompt. "Now" is the server clock
 * (authoritative, immune to wrong device clocks); only the time zone comes
 * from the client, so countdowns are phrased in the shopper's own time.
 */
export function buildRequestContextPrompt(
  context: AssistantClientContext,
  now: Date = new Date(),
): string {
  const liveCampaigns = CAMPAIGNS.map((campaign) =>
    describeLiveCampaign(campaign, now),
  ).filter((line): line is string => line !== null);

  const campaignSection =
    liveCampaigns.length > 0
      ? `Live campaigns (state urgency naturally, e.g. "ends in about 3 hours — be quick"; never invent deadlines):\n${liveCampaigns.join('\n')}`
      : 'No campaign is live right now. Do not mention or invent sales deadlines.';

  return `
## Shopper context (trusted, set by the app)
- Current time for the shopper: ${formatLocalNow(now, context.timeZone)} (${context.timeZone})
- Platform: ${context.platform}. ${PLATFORM_GUIDANCE[context.platform]}
- Never ask which platform or time zone the shopper is on; you already know.

${campaignSection}
`.trim();
}
