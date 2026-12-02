import { Text } from '@kiichan/design-system';
import type { HeadingBlock } from '@/features/assistant/schema';

export const AssistantHeadingBlock = ({ block }: { block: HeadingBlock }) => {
  return (
    <div className="flex flex-col gap-0.5">
      <Text variant="subtitle1" as="h3" className="text-neutral-900">
        {block.content}
      </Text>
      {block.subtitle ? (
        <Text variant="caption" className="text-neutral-600">
          {block.subtitle}
        </Text>
      ) : null}
    </div>
  );
};
