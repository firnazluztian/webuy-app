import { Icon, Text } from '@kiichan/design-system';
import type { ProsConsBlock } from '@/features/assistant/schema';

interface VerdictGroupProps {
  title?: string;
  items: string[];
  icon: string;
  surfaceClassName: string;
  iconClassName: string;
}

const VerdictGroup = ({
  title,
  items,
  icon,
  surfaceClassName,
  iconClassName,
}: VerdictGroupProps) => {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`flex flex-col gap-2 rounded-xl p-3 ${surfaceClassName}`}>
      {title ? (
        <Text variant="subtitle2" className="text-neutral-900">
          {title}
        </Text>
      ) : null}
      <ul className="flex flex-col gap-1.5">
        {items.map((item, index) => (
          <li key={`${index}-${item}`} className="flex items-start gap-2">
            <Icon
              icon={icon}
              className={`mt-0.5 h-4 w-4 shrink-0 ${iconClassName}`}
            />
            <Text variant="body2" className="text-neutral-800">
              {item}
            </Text>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const AssistantProsConsBlock = ({ block }: { block: ProsConsBlock }) => {
  return (
    <div className="flex flex-col gap-2">
      <VerdictGroup
        title={block.prosTitle}
        items={block.pros}
        icon="mdi:plus-circle"
        surfaceClassName="bg-success-50"
        iconClassName="text-success-600"
      />
      <VerdictGroup
        title={block.consTitle}
        items={block.cons}
        icon="mdi:minus-circle"
        surfaceClassName="bg-danger-50"
        iconClassName="text-danger-600"
      />
    </div>
  );
};
