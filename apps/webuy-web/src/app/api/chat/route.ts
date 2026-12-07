import {
  convertToModelMessages,
  hasToolCall,
  isStepCount,
  streamText,
  type UIMessage,
} from 'ai';
import { isAssistantMode } from '@/features/assistant/types';
import type { AssistantMode } from '@/features/assistant/types';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/types';
import { assistantModel } from '@/lib/assistant/model';
import {
  buildRequestContextPrompt,
  parseClientContext,
} from '@/lib/assistant/request-context';
import {
  buildAssistantSystemPrompt,
  buildGenerativeSystemPrompt,
} from '@/lib/assistant/system-prompt';
import {
  createAssistantTools,
  createGenerativeAssistantTools,
} from '@/lib/assistant/tools';

export const maxDuration = 60;

export async function POST(req: Request) {
  const authorization = req.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return Response.json(
      { error: 'Sign in required to use the assistant.' },
      { status: 401 },
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: 'Assistant is unavailable. ANTHROPIC_API_KEY is not configured.' },
      { status: 503 },
    );
  }

  const body = (await req.json()) as {
    messages?: UIMessage[];
    locale?: string;
    mode?: string;
    context?: unknown;
  };

  const messages = body.messages ?? [];
  const rawLocale = body.locale ?? 'en';
  const locale: Locale = isLocale(rawLocale) ? rawLocale : 'en';
  const mode: AssistantMode = isAssistantMode(body.mode)
    ? body.mode
    : 'general';

  const basePrompt =
    mode === 'generative'
      ? buildGenerativeSystemPrompt(locale)
      : buildAssistantSystemPrompt(locale);
  const system = `${basePrompt}\n\n${buildRequestContextPrompt(
    parseClientContext(body.context),
  )}`;
  const tools =
    mode === 'generative'
      ? createGenerativeAssistantTools(locale)
      : createAssistantTools(locale);

  const result = streamText({
    model: assistantModel,
    system,
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: [isStepCount(8), hasToolCall('present_ui')],
  });

  return result.toUIMessageStreamResponse();
}
