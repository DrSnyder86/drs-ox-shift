import { useLayoutEffect, useRef } from 'react';
import type { ControllerRenderProps } from 'react-hook-form';
import LibIcon from '../components/LibIcon';
import type { FormValues } from '../features/dialog/InputDialog';
import type { ISelect } from '../typings/dialog';
import './ThemeCards.css';

type Props = {
  row: ISelect;
  field: ControllerRenderProps<FormValues, `test.${number}.value`>;
  error?: string;
};

// Present the same point in a job in each theme's gauge. Static samples never
// subscribe to progress events, claim input, play sounds or run a timer.
const radioPeaks = [3, 5, 9, 6, 14, 9, 4, 7, 3, 2, 6, 12, 8, 15, 10, 4, 7, 3, 2, 5, 8, 4, 11, 6, 3];
const pulse = Array.from({ length: 25 }, (_, i) => 5 + 10 * Math.max(0, 1 - Math.abs(i - 15) / 3) ** 2);

function Meter({ theme }: { theme: string }) {
  if (theme === 'modern' || theme === 'dispatch') {
    const heights = theme === 'modern' ? pulse : radioPeaks;
    return (
      <svg viewBox="0 0 100 16" preserveAspectRatio="none">
        {heights.map((height, i) => (
          <rect key={i} x={i * 4 + 1} y={(16 - height) / 2} width={theme === 'modern' ? 2.6 : 2}
            height={height} rx="0.8" fill={i === 15 ? 'var(--sample-peak)' : i < 15 ? 'currentColor' : 'var(--sample-track)'} />
        ))}
      </svg>
    );
  }
  return <i />;
}

export function ThemeCards({ row, field, error }: Props) {
  const group = useRef<HTMLDivElement>(null);
  // A gamepad changes the form value directly. Leave keyboard focus on the
  // checked tile when changing devices, without stealing it from other rows.
  useLayoutEffect(() => {
    const list = group.current;
    if (list?.contains(document.activeElement)) {
      list.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true });
    }
  }, [field.value]);

  return (
    <>
      <div ref={group} role="radiogroup" aria-label={row.label} aria-required={row.required}
        className="ox-theme-cards" data-count={row.options.length}>
        {row.options.map(({ value, label, disabled }) => {
          const checked = value === field.value;
          return (
            <label key={value} data-theme-choice={value}>
              <input type="radio" name={field.name} value={value}
                ref={checked ? field.ref : undefined} checked={checked} tabIndex={checked ? 0 : -1}
                disabled={row.disabled || disabled} onBlur={field.onBlur}
                onChange={() => field.onChange(value)} />
              <span className="ox-sample-title">{label || value}</span>
              <span className="ox-sample-rail" aria-hidden="true">
                <span className="ox-sample-meter"><Meter theme={value} /></span>
                {checked && <LibIcon icon="check" aria-hidden="true" />}
              </span>
            </label>
          );
        })}
      </div>
      {error && <small role="alert">{error}</small>}
    </>
  );
}
