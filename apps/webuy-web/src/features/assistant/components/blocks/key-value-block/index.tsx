import { Text } from '@kiichan/design-system';
import type { KeyValueBlock } from '@/features/assistant/schema';

export const AssistantKeyValueBlock = ({ block }: { block: KeyValueBlock }) => {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-primary-50/60 p-3">
      {block.title ? (
        <Text variant="subtitle2" className="text-neutral-900">
          {block.title}
        </Text>
      ) : null}
      <dl className="flex flex-col divide-y divide-neutral-200">
        {block.items.map((item, index) => (
          <div
            key={`${index}-${item.label}`}
            className="flex items-baseline justify-between gap-4 py-1.5 first:pt-0 last:pb-0"
          >
            <Text as="dt" variant="caption" className="text-neutral-600">
              {item.label}
            </Text>
            <Text
              as="dd"
              variant="body2"
              className="text-right font-medium text-neutral-900"
            >
              {item.value}
            </Text>
          </div>
        ))}
      </dl>
    </div>
  );
};
