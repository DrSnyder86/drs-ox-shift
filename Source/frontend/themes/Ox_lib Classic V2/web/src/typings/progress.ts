export interface CircleProgressbarProps {
  label?: string;
  duration: number;
  canCancel?: boolean;
  cancelKey?: string;
  position?: 'middle' | 'bottom';
  percent?: boolean;
}

export interface ProgressbarProps {
  label: string;
  duration: number;
  canCancel?: boolean;
  cancelKey?: string;
}
