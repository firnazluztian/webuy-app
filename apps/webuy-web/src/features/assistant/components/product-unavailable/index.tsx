import { Text } from '@kiichan/design-system';

export const ProductUnavailable = ({ id }: { id: number }) => {
  return (
    <Text variant="caption" className="text-neutral-600">
      Product #{id} is unavailable.
    </Text>
  );
};
