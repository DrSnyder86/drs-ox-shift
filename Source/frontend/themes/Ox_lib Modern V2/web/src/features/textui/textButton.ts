import type { PadAction } from '../../hooks/useController';
import type { TextUiProps } from '../../typings';

type Button = Exclude<PadAction, 'stick'>;

// Only translate known control IDs or explicit pad buttons, never a bare keyboard letter.
// These are display hints; the resource showing the prompt still handles the input.
const buttons: Record<string, Button | undefined> = {
  38: 'prev', 44: 'next', 46: 'right', 47: 'left', 51: 'right', 52: 'left',
  LB: 'prev', L1: 'prev', RB: 'next', R1: 'next',
  A: 'select', CROSS: 'select', B: 'back', CIRCLE: 'back',
  UP: 'up', DOWN: 'down', LEFT: 'left', RIGHT: 'right',
};

export function textButton(keys: TextUiProps['controllerKeys'], key: string): Button | undefined {
  if (!keys) return;
  const binding = keys[key.trim().toUpperCase()];
  if (typeof binding !== 'string' && typeof binding !== 'number') return;
  const name = String(binding).trim().toUpperCase().replace(/^D[ -]?PAD[ _-]?/, '');
  return buttons[name];
}

