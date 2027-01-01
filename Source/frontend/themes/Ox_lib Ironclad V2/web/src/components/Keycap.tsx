import { useEffect, useState } from 'react';
import './Keycap.css';

const names = new Map(Object.entries({
  escape: 'Esc', esc: 'Esc', return: 'Enter', enter: 'Enter', backspace: 'Backspace', back: 'Backspace',
  spacebar: 'Space', space: 'Space', ctrl: 'Ctrl', control: 'Ctrl', shift: 'Shift', alt: 'Alt', tab: 'Tab',
  pageup: 'PgUp', pagedown: 'PgDn', pgup: 'PgUp', pgdn: 'PgDn', home: 'Home', end: 'End',
  insert: 'Ins', delete: 'Del', capslock: 'Caps',
  arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', up: '↑', down: '↓', left: '←', right: '→',
}));

export function keyLabel(name: string) {
  if (name === ' ') return 'Space';
  const key = name.trim();
  return names.get(key.toLowerCase()) ?? key.toUpperCase();
}

const arrows = new Map([['↑', 0], ['→', 90], ['↓', 180], ['←', 270]]);

type Props = { name: string; className?: string; held?: boolean; compact?: boolean };

export function Keycap({ name, className, held, compact }: Props) {
  const label = keyLabel(name);
  const angle = arrows.get(label);
  const [pressed, setPressed] = useState(false);

  // Observe only the displayed key. The owning menu or gameplay script handles the action.
  useEffect(() => {
    let release: number | undefined;
    let downAt = 0;
    const reset = () => {
      window.clearTimeout(release);
      downAt = 0;
      setPressed(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || keyLabel(event.key) !== label) return;
      if (event.type === 'keydown' && event.target instanceof HTMLInputElement &&
          event.target.type === 'password' && label.length === 1) return;
      if (event.type === 'keydown') {
        window.clearTimeout(release);
        downAt = performance.now();
        setPressed(true);
      } else if (downAt) {
        // Even a short tap should reach the bottom of its travel.
        release = window.setTimeout(reset, Math.max(0, 95 - (performance.now() - downAt)));
      }
    };
    reset();
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKey, true);
    window.addEventListener('blur', reset);
    return () => {
      window.clearTimeout(release);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keyup', onKey, true);
      window.removeEventListener('blur', reset);
    };
  }, [label]);

  return (
    <kbd className={className ? 'ox-keycap ' + className : 'ox-keycap'} data-key={label}
      data-down={pressed || held || undefined}>
      <span>
        {compact && label === 'Backspace' ? (
          <svg viewBox="0 0 24 18" role="img" aria-label="Backspace">
            <path d="M8 2h14v14H8L2 9zM11 6l6 6m0-6-6 6" />
          </svg>
        ) : angle === undefined ? label : (
          <svg viewBox="0 0 16 16" role="img" aria-label={name}>
            <path d="M8 14V2M3 7l5-5 5 5" transform={'rotate(' + angle + ' 8 8)'} />
          </svg>
        )}
      </span>
    </kbd>
  );
}
