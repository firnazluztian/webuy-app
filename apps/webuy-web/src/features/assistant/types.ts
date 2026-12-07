export type AssistantMode = 'general' | 'generative';

export function isAssistantMode(value: unknown): value is AssistantMode {
  return value === 'general' || value === 'generative';
}

export type AssistantPlatform = 'web' | 'mobile';

export function isAssistantPlatform(value: unknown): value is AssistantPlatform {
  return value === 'web' || value === 'mobile';
}

/** What the browser tells the server about the shopper's current surface. */
export interface AssistantClientContext {
  platform: AssistantPlatform;
  /** IANA zone, e.g. "Asia/Jakarta". Validated server-side before use. */
  timeZone: string;
}
