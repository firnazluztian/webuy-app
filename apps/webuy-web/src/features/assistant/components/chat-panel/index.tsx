'use client';

import { Button, Input, Skeleton, Text } from '@kiichan/design-system';
import type { ChatStatus, UIMessage } from 'ai';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSession } from '@/features/account/hooks/use-session';
import { LoginGate } from '@/features/assistant/components/login-gate';
import { MessageList } from '@/features/assistant/components/message-list';
import { WelcomeEmpty } from '@/features/assistant/components/welcome-empty';
import { useSpeechToText } from '@/features/assistant/hooks/use-speech-to-text';
import type { AssistantMode } from '@/features/assistant/types';
import { useTranslations } from '@/features/shell/hooks/use-translations';
import type { Locale } from '@/i18n/types';

interface ChatPanelProps {
  locale: Locale;
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
  messages: UIMessage[];
  status: ChatStatus;
  error: Error | undefined;
  onSendMessage: (text: string) => void;
  onClearConversation: () => void;
  onNavigateAway?: () => void;
  /** True while this panel shell (popover or dialog) is visible. */
  isOpen: boolean;
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

export const ChatPanel = ({
  locale,
  mode,
  onModeChange,
  messages,
  status,
  error,
  onSendMessage,
  onClearConversation,
  onNavigateAway,
  isOpen,
  isExpanded,
  onToggleExpanded,
}: ChatPanelProps) => {
  const t = useTranslations(locale);
  const router = useRouter();
  const session = useSession();
  const [input, setInput] = useState('');
  const [scrollNonce, setScrollNonce] = useState(0);

  // Reopen / mode switch: pin to the latest messages (Popover may keep us mounted).
  useEffect(() => {
    if (!isOpen || messages.length === 0) {
      return;
    }
    setScrollNonce((value) => value + 1);
  }, [isOpen, mode, messages.length]);

  const isBusy = status === 'submitted' || status === 'streaming';
  const isSignedIn = Boolean(session.data);
  const canClear = isSignedIn && messages.length > 0 && !isBusy;
  const displayName =
    session.data?.firstName?.trim() ||
    session.data?.username?.trim() ||
    t.shell.assistantGuestName;

  const subtitle =
    mode === 'generative'
      ? t.shell.assistantGenerativeSubtitle
      : t.shell.assistantSubtitle;
  const placeholder =
    mode === 'generative'
      ? t.shell.assistantGenerativePlaceholder
      : t.shell.assistantPlaceholder;
  const emptyLabel =
    mode === 'generative'
      ? t.shell.assistantGenerativeEmpty
      : t.shell.assistantEmpty;

  const speech = useSpeechToText({
    locale,
    value: input,
    onValueChange: setInput,
    disabled: isBusy || !isSignedIn,
  });

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isBusy || !isSignedIn) {
      return;
    }
    speech.stop();
    onSendMessage(trimmed);
    setInput('');
    setScrollNonce((value) => value + 1);
  };

  const handleNavigate = (href: string) => {
    onNavigateAway?.();
    router.push(href);
  };

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-2 border-b border-neutral-100 px-4 py-3">
        <div className="min-w-0">
          <Text variant="subtitle1" className="text-neutral-900">
            {t.shell.assistantTitle}
          </Text>
          <Text variant="caption" className="text-neutral-500">
            {subtitle}
          </Text>
        </div>
        <Button
          type="button"
          variant="ghost"
          isIconOnly
          leftIcon={isExpanded ? 'mdi:arrow-collapse' : 'mdi:arrow-expand'}
          aria-label={
            isExpanded ? t.shell.assistantCollapse : t.shell.assistantExpand
          }
          onClick={onToggleExpanded}
        />
      </div>

      <div className="flex gap-2 border-b border-neutral-100 px-4 py-2">
        <Button
          type="button"
          variant={mode === 'general' ? 'primary' : 'outline'}
          size="sm"
          aria-pressed={mode === 'general'}
          onClick={() => onModeChange('general')}
        >
          {t.shell.assistantTabGeneral}
        </Button>
        <Button
          type="button"
          variant={mode === 'generative' ? 'primary' : 'outline'}
          size="sm"
          aria-pressed={mode === 'generative'}
          onClick={() => onModeChange('generative')}
        >
          {t.shell.assistantTabGenerative}
        </Button>
      </div>

      {session.isLoading ? (
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-4 py-6">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : !isSignedIn ? (
        <LoginGate locale={locale} onNavigateAway={onNavigateAway} />
      ) : messages.length === 0 && !isBusy ? (
        <WelcomeEmpty
          locale={locale}
          displayName={displayName}
          mode={mode}
          onSendMessage={handleSend}
          disabled={isBusy}
        />
      ) : (
        <MessageList
          messages={messages}
          locale={locale}
          emptyLabel={emptyLabel}
          thinkingLabel={t.shell.assistantThinking}
          onNavigate={handleNavigate}
          onSendMessage={handleSend}
          disabled={isBusy}
          isBusy={isBusy}
          scrollNonce={scrollNonce}
        />
      )}

      {error && isSignedIn ? (
        <div className="px-4 pb-2">
          <Text variant="caption" className="text-danger">
            {t.shell.assistantError}
          </Text>
        </div>
      ) : null}

      {speech.error && isSignedIn ? (
        <div className="px-4 pb-2">
          <Text variant="caption" className="text-danger">
            {speech.error === 'permission'
              ? t.shell.assistantVoicePermissionError
              : t.shell.assistantVoiceError}
          </Text>
        </div>
      ) : null}

      {isSignedIn ? (
        <>
          <div className="border-t border-neutral-100 px-3 pt-2">
            {canClear ? (
              <div className="mb-1 flex justify-end">
                <Button
                  type="button"
                  variant="link"
                  leftIcon="mdi:trash-can-outline"
                  onClick={onClearConversation}
                >
                  {t.shell.assistantClear}
                </Button>
              </div>
            ) : null}
          </div>

          <form
            className="flex w-full items-center gap-2 px-3 pb-2"
            onSubmit={(event) => {
              event.preventDefault();
              handleSend(input);
            }}
          >
            {speech.isSupported ? (
              <Button
                type="button"
                variant={speech.isListening ? 'primary' : 'outline'}
                isIconOnly
                leftIcon={
                  speech.isListening ? 'mdi:microphone' : 'mdi:microphone-outline'
                }
                aria-label={
                  speech.isListening
                    ? t.shell.assistantVoiceStop
                    : t.shell.assistantVoiceStart
                }
                aria-pressed={speech.isListening}
                disabled={isBusy}
                onClick={speech.toggle}
              />
            ) : null}
            <Input
              value={input}
              fullWidth
              onChange={(event) => setInput(event.target.value)}
              placeholder={
                speech.isListening ? t.shell.assistantListening : placeholder
              }
              disabled={isBusy}
            />

            <Button
              type="submit"
              variant="outline"
              isIconOnly
              leftIcon="mdi:send"
              aria-label={t.shell.assistantSend}
              disabled={isBusy || !input.trim()}
            />
          </form>
        </>
      ) : null}
    </div>
  );
};
