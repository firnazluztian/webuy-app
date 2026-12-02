import { Icon, Text } from '@kiichan/design-system';
import type { ListBlock } from '@/features/assistant/schema';

export const AssistantListBlock = ({ block }: { block: ListBlock }) => {
  const style = block.style ?? 'bullet';

  if (style === 'numbered') {
    return (
      <ol className="flex list-decimal flex-col gap-1.5 pl-5 marker:text-neutral-500">
        {block.items.map((item, index) => (
          <li key={`${index}-${item}`}>
            <Text variant="body2" className="text-neutral-800">
              {item}
            </Text>
          </li>
        ))}
      </ol>
    );
  }

  if (style === 'check') {
    return (
      <ul className="flex flex-col gap-1.5">
        {block.items.map((item, index) => (
          <li key={`${index}-${item}`} className="flex items-start gap-2">
            <Icon
              icon="mdi:check-circle"
              className="mt-0.5 h-4 w-4 shrink-0 text-success-600"
            />
            <Text variant="body2" className="text-neutral-800">
              {item}
            </Text>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-neutral-500">
      {block.items.map((item, index) => (
        <li key={`${index}-${item}`}>
          <Text variant="body2" className="text-neutral-800">
            {item}
          </Text>
        </li>
      ))}
    </ul>
  );
};
