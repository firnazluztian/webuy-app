import { Notification } from '@kiichan/design-system';
import type { CalloutBlock, CalloutTone } from '@/features/assistant/schema';

type NotificationVariant = 'primary' | 'success' | 'warning' | 'info';

const TONE_STYLES: Record<
  CalloutTone,
  { variant: NotificationVariant; icon: string }
> = {
  info: { variant: 'info', icon: 'mdi:information-outline' },
  tip: { variant: 'primary', icon: 'mdi:lightbulb-on-outline' },
  success: { variant: 'success', icon: 'mdi:check-circle-outline' },
  warning: { variant: 'warning', icon: 'mdi:alert-outline' },
};

export const AssistantCalloutBlock = ({ block }: { block: CalloutBlock }) => {
  const { variant, icon } = TONE_STYLES[block.tone ?? 'info'];

  return (
    <Notification title={block.title} variant={variant} icon={icon}>
      <span className="whitespace-pre-wrap">{block.content}</span>
    </Notification>
  );
};
