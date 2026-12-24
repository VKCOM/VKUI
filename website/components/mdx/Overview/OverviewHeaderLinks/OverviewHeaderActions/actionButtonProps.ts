export type ActionIcon = React.ComponentType<{ className?: string }>;

export const actionButtonProps = {
  align: 'left',
  appearance: 'neutral',
  mode: 'secondary',
  stretched: true,
  size: 'm',
} as const;
