export type AssistantMode = 'general' | 'generative';

export function isAssistantMode(value: unknown): value is AssistantMode {
  return value === 'general' || value === 'generative';
}
