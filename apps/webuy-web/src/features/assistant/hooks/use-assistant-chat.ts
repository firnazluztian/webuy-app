'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getAssistantClientContext } from '@/features/assistant/client-context';
import {
  clearAssistantMessages,
  loadAssistantMessages,
  saveAssistantMessages,
} from '@/features/assistant/storage';
import type { AssistantMode } from '@/features/assistant/types';
import type { Locale } from '@/i18n/types';
import { getStoredToken } from '@/lib/commerce-api';

const CHAT_IDS: Record<AssistantMode, string> = {
  general: 'webuy-assistant',
  generative: 'webuy-assistant-generative',
};

export function useAssistantChat(locale: Locale, mode: AssistantMode) {
  const localeRef = useRef(locale);
  localeRef.current = locale;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const [initialMessages] = useState<UIMessage[]>(() =>
    loadAssistantMessages(mode),
  );

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        headers: () => {
          const token = getStoredToken();
          const headers: Record<string, string> = {};
          if (token) {
            headers.Authorization = `Bearer ${token}`;
          }
          return headers;
        },
        body: () => ({
          locale: localeRef.current,
          mode: modeRef.current,
          context: getAssistantClientContext(),
        }),
      }),
    [],
  );

  const chat = useChat({
    id: CHAT_IDS[mode],
    transport,
    messages: initialMessages,
  });

  useEffect(() => {
    saveAssistantMessages(mode, chat.messages);
  }, [chat.messages, mode]);

  const clearConversation = () => {
    chat.setMessages([]);
    clearAssistantMessages(mode);
  };

  return {
    ...chat,
    clearConversation,
  };
}
