import type { UIMessage } from 'ai';
import type { AssistantMode } from '@/features/assistant/types';
import { isAssistantMode } from '@/features/assistant/types';

export const ASSISTANT_CHAT_STORAGE_KEY = 'webuy-assistant-chat-v1';
export const ASSISTANT_GENERATIVE_CHAT_STORAGE_KEY =
  'webuy-assistant-chat-generative-v1';
export const ASSISTANT_BUBBLE_DISMISSED_KEY = 'webuy-assistant-bubble-dismissed-v1';
export const ASSISTANT_MODE_STORAGE_KEY = 'webuy-assistant-mode-v1';

const CHAT_STORAGE_KEYS: Record<AssistantMode, string> = {
  general: ASSISTANT_CHAT_STORAGE_KEY,
  generative: ASSISTANT_GENERATIVE_CHAT_STORAGE_KEY,
};

export function assistantChatStorageKey(mode: AssistantMode): string {
  return CHAT_STORAGE_KEYS[mode];
}

export function loadAssistantMessages(mode: AssistantMode): UIMessage[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(assistantChatStorageKey(mode));
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as UIMessage[];
  } catch {
    return [];
  }
}

export function saveAssistantMessages(
  mode: AssistantMode,
  messages: UIMessage[],
): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(
    assistantChatStorageKey(mode),
    JSON.stringify(messages),
  );
}

export function clearAssistantMessages(mode: AssistantMode): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(assistantChatStorageKey(mode));
}

/** localStorage: dismiss is a preference that should survive refresh + new tabs. */
export function loadAssistantBubbleDismissed(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.localStorage.getItem(ASSISTANT_BUBBLE_DISMISSED_KEY) === '1';
}

export function saveAssistantBubbleDismissed(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(ASSISTANT_BUBBLE_DISMISSED_KEY, '1');
}

/** Last selected General / Generative UI mode. */
export function loadAssistantMode(): AssistantMode {
  if (typeof window === 'undefined') {
    return 'general';
  }
  const raw = window.localStorage.getItem(ASSISTANT_MODE_STORAGE_KEY);
  return isAssistantMode(raw) ? raw : 'general';
}

export function saveAssistantMode(mode: AssistantMode): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(ASSISTANT_MODE_STORAGE_KEY, mode);
}
