import { Progress } from '@mantine/core';

const normalized = (value: number) => (Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0);

export const MenuPercentage = ({ value }: { value: number }) => (
  <span className="ox-menu-percentage">{Math.round(normalized(value))}%</span>
);

export const MenuProgress = ({ label, value, color }: { label: string; value: number; color?: string }) => (
  <Progress
    aria-label={label}
    value={normalized(value)}
    color={color}
    classNames={{ root: 'ox-menu-track', bar: color ? 'ox-menu-custom-fill' : 'ox-menu-fill' }}
  />
);
