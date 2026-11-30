'use client';

import { Button, Text } from '@kiichan/design-system';
import type { AssistantMode } from '@/features/assistant/types';
import {
  getWelcomeGreeting,
  getWelcomeSuggestions,
} from '@/features/assistant/welcome';
import type { Locale } from '@/i18n/types';

interface WelcomeEmptyProps {
  locale: Locale;
  displayName: string;
  mode: AssistantMode;
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

const HINTS: Record<AssistantMode, Record<Locale, string>> = {
  general: {
    en: 'Pick a suggestion below, or type your own question.',
    ko: '아래에서 골라 시작하거나 직접 질문해 보세요.',
    id: 'Pilih salah satu di bawah, atau ketik pertanyaan Anda.',
  },
  generative: {
    en: 'Pick a command below, or tell me what to change on the page.',
    ko: '아래 명령을 고르거나 페이지에서 바꿀 내용을 말해 주세요.',
    id: 'Pilih perintah di bawah, atau bilang apa yang ingin diubah di halaman.',
  },
};

export const WelcomeEmpty = ({
  locale,
  displayName,
  mode,
  onSendMessage,
  disabled = false,
}: WelcomeEmptyProps) => {
  const suggestions = getWelcomeSuggestions(locale, mode);

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-5 px-4 py-6">
      <div className="flex flex-col gap-2">
        <Text variant="subtitle1" className="text-neutral-900">
          {getWelcomeGreeting(locale, displayName, mode)}
        </Text>
        <Text variant="body2" className="text-neutral-600">
          {HINTS[mode][locale]}
        </Text>
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion.label}
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => onSendMessage(suggestion.message)}
          >
            {suggestion.label}
          </Button>
        ))}
      </div>
    </div>
  );
};
