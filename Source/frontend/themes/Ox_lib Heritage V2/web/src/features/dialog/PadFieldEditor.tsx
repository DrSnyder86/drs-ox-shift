import { SelectionIcon } from './SettingsField';
import { DesktopHints, MouseKey } from '../../components/MouseHints';
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import tinycolor from 'tinycolor2';
import dayjs from 'dayjs';
import { PadKey } from '../../components/PadHints';
import { Keycap } from '../../components/Keycap';
import { useControlHints, type PadAction } from '../../hooks/useController';
import type { InputProps, ISelect, IColorInput, IDateInput, ITimeInput } from '../../typings';
import PadKeyboard from './PadKeyboard';

export interface EditorHandle { press: (action: PadAction) => void }
export type DialogRow = InputProps['rows'][number];
type EditorProps = {
  row: DialogRow;
  initial: any;
  onDone: (value: any) => void;
  onCancel: () => void;
};

const move = (value: number, delta: number, length: number) => (value + delta + length) % length;
const step = (action: PadAction) => action === 'left' || action === 'up' ? -1 : 1;
const wrapKeys: Record<string, PadAction> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'select', ' ': 'select',
};

function EditorActions({ save, cancel, clear, choice }: {
  save: () => void;
  cancel: () => void;
  clear?: () => void;
  choice?: 'Toggle' | 'Choose';
}) {
  const hints = useControlHints(true);
  return (
    <>
      <div className="ox-pad-editor__actions">
        {clear && <button type="button" onClick={clear}>Clear</button>}
        <button type="button" onClick={cancel}>Back</button>
        <button type="button" onClick={save}>Done</button>
      </div>
      {hints === 'controller' && (
        <div className="ox-pad-hints ox-dialog-hints">
          <span><PadKey name="move" /> Move</span>
          {choice ? <span><PadKey name="select" /> {choice}</span> : <span><PadKey name="change" /> Change</span>}
          {clear && <span><PadKey name="prev" /> Clear</span>}
          <span><PadKey name="back" /> Back</span>
          <span><PadKey name="next" /> Done</span>
        </div>
      )}
      {hints === 'keyboard' && (
        <DesktopHints scrollSelector=".ox-pad-editor__choices" className="ox-key-hints ox-dialog-hints">
          <span><Keycap name="Tab" /> Move</span>
          <span><Keycap name="Enter" /><MouseKey button="left" /> Select</span>
          <span><Keycap name="Esc" /> Back</span>
        </DesktopHints>
      )}
    </>
  );
}

// Edit a draft, so backing out of a picker never changes the submitted value.
const ChoiceEditor = forwardRef<EditorHandle, EditorProps & { row: ISelect }>(
  ({ row, initial, onDone, onCancel }, ref) => {
    const multi = row.type === 'multi-select';
    const options = row.options.filter(option => !option.disabled);
    const [values, setValues] = useState<string[]>(() =>
      Array.isArray(initial) ? initial : initial == null ? [] : [initial]);
    const [index, setIndex] = useState(() => Math.max(0, options.findIndex(o => o.value === values[0])));
    const current = useRef<HTMLButtonElement>(null);
    React.useLayoutEffect(() => { current.current?.scrollIntoView({ block: 'nearest' }); }, [index]);
    const clear = row.clearable && !row.required ? () => onDone(multi ? [] : null) : undefined;
    const save = () => onDone(multi ? values : options[index]?.value ?? initial);
    const atLimit = multi && row.maxSelectedValues != null && values.length >= row.maxSelectedValues;
    const choose = (value: string) => {
      if (!multi) return onDone(value);
      if (values.includes(value)) setValues(values.filter(v => v !== value));
      else if (!atLimit) setValues([...values, value]);
    };
    const press = (action: PadAction) => {
      if (action === 'back') return onCancel();
      if (action === 'prev') return clear?.();
      if (action === 'next') return save();
      if (!options.length || action === 'stick') return;
      if (action === 'select') return choose(options[index].value);
      setIndex(move(index, step(action), options.length));
    };
    useImperativeHandle(ref, () => ({ press }));
    return (
      <>
        <div className="ox-pad-editor__choices">
          {!options.length && <span>No choices available</span>}
          {options.map((option, i) => (
            <button key={option.value} type="button" ref={index === i ? current : undefined}
              data-selected={index === i || undefined} aria-pressed={values.includes(option.value)}
              disabled={atLimit && !values.includes(option.value)}
              onClick={() => { setIndex(i); choose(option.value); }}>
              <span>
                {row.setting && <SelectionIcon setting={row.setting} value={option.value} />}
                {option.label || option.value}
              </span>
              {values.includes(option.value) && <span>✓</span>}
            </button>
          ))}
        </div>
        {multi && row.maxSelectedValues != null && (
          <div className="ox-pad-editor__help">{values.length} / {row.maxSelectedValues}</div>
        )}
        <EditorActions save={save} cancel={onCancel} clear={clear} choice={multi ? 'Toggle' : 'Choose'} />
      </>
    );
  }
);

type Part = { name: string; value: string | number; adjust: (delta: number) => void };
type PartsProps = {
  parts: Part[];
  save: () => void;
  cancel: () => void;
  clear?: () => void;
};
const Parts = forwardRef<EditorHandle, PartsProps>(({ parts, save, cancel, clear }, ref) => {
  const [index, setIndex] = useState(0);
  const current = useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => { current.current?.scrollIntoView({ block: 'nearest' }); }, [index]);
  useImperativeHandle(ref, () => ({
    press(action) {
      if (action === 'back') return cancel();
      if (action === 'prev') return clear?.();
      if (action === 'next' || action === 'select') return save();
      if (action === 'left' || action === 'right') parts[index].adjust(step(action));
      if (action === 'up' || action === 'down') setIndex(move(index, step(action), parts.length));
    },
  }));
  return (
    <>
      <div className="ox-pad-editor__choices">
        {parts.map(({ name, value, adjust }, i) => (
          <div className="ox-pad-part" key={name} ref={i === index ? current : undefined}
            data-selected={i === index || undefined}>
            <span>{name}</span>
            <button type="button" aria-label={'Decrease ' + name} onClick={() => { setIndex(i); adjust(-1); }}>−</button>
            <strong>{value}</strong>
            <button type="button" aria-label={'Increase ' + name} onClick={() => { setIndex(i); adjust(1); }}>+</button>
          </div>
        ))}
      </div>
      <EditorActions save={save} cancel={cancel} clear={clear} />
    </>
  );
});

const DateEditor = forwardRef<EditorHandle, EditorProps & { row: IDateInput | ITimeInput }>(
  ({ row, initial, onDone, onCancel }, ref) => {
    const time = row.type === 'time';
    const range = row.type === 'date-range';
    const bound = (date: dayjs.Dayjs) => {
      if (time) return date.second(0).millisecond(0);
      if (row.min && date.isBefore(dayjs(row.min), 'day')) return dayjs(row.min).startOf('day');
      if (row.max && date.isAfter(dayjs(row.max), 'day')) return dayjs(row.max).startOf('day');
      return date.startOf('day');
    };
    const [dates, setDates] = useState(() => {
      const start = bound(dayjs((range ? initial?.[0] : initial) ?? Date.now()));
      return range ? [start, bound(dayjs(initial?.[1] ?? start))] : [start];
    });
    const units = time ? (['hour', 'minute'] as const) : (['day', 'month', 'year'] as const);
    const parts = dates.flatMap((date, i) => units.map(unit => ({
      name: (range ? (i ? 'End ' : 'Start ') + unit : unit[0].toUpperCase() + unit.slice(1)),
      value: date.format({ hour: 'HH', minute: 'mm', year: 'YYYY', day: 'DD', month: 'MMM' }[unit]),
      adjust(delta: number) {
        const next = dates.slice();
        next[i] = bound(date.add(delta, unit));
        if (range && next[0].isAfter(next[1])) next[1 - i] = next[i];
        setDates(next);
      },
    })));
    return (
      <>
        <strong>{dates.map(d => d.format(time ? (row.format === '24' ? 'HH:mm' : 'h:mm A') : row.format || 'DD/MM/YYYY')).join(' – ')}</strong>
        <Parts ref={ref} parts={parts} cancel={onCancel}
          clear={row.clearable && !row.required ? () => onDone(range ? [null, null] : null) : undefined}
          save={() => onDone(range ? dates.map(d => d.valueOf()) : dates[0].valueOf())} />
      </>
    );
  }
);

const ColorEditor = forwardRef<EditorHandle, EditorProps & { row: IColorInput }>(
  ({ row, initial, onDone, onCancel }, ref) => {
    const [channels, setChannels] = useState(() => tinycolor(initial || '#60efb1').toRgb());
    const color = tinycolor(channels);
    const format = row.format ?? 'hex';
    const value = format === 'hexa' ? color.toHex8String()
      : format === 'hex' ? color.toHexString()
      : format.startsWith('hsl') ? color.toHslString() : color.toRgbString();
    const parts: Part[] = (['r', 'g', 'b'] as const).map((key, i) => ({
      name: ['Red', 'Green', 'Blue'][i],
      value: channels[key],
      adjust: delta => setChannels({ ...channels, [key]: Math.min(255, Math.max(0, channels[key] + delta)) }),
    }));
    if (format.endsWith('a')) parts.push({
      name: 'Opacity',
      value: Math.round(channels.a * 100) + '%',
      adjust: delta => setChannels({ ...channels, a: Math.min(100, Math.max(0, Math.round(channels.a * 100) + delta)) / 100 }),
    });
    return (
      <>
        <strong><span className="ox-pad-swatch" style={{ background: value }} />{value}</strong>
        <Parts ref={ref} parts={parts} save={() => onDone(value)} cancel={onCancel} />
      </>
    );
  }
);

const PadFieldEditor = forwardRef<EditorHandle, EditorProps>((props, ref) => {
  const { row, initial, onDone, onCancel } = props;
  const inner = useRef<EditorHandle>(null);
  const focusOnMount = React.useCallback((node: HTMLDivElement | null) => node?.focus({ preventScroll: true }), []);
  useImperativeHandle(ref, () => ({ press: action => inner.current?.press(action) }));
  if (row.type === 'input' || row.type === 'textarea' || row.type === 'number') {
    const toNumber = (value: string) => {
      const precision = row.type === 'number' ? row.precision ?? 10 : 10;
      return Number(Number(value).toFixed(Math.min(100, Math.max(0, precision))));
    };
    return (
      <PadKeyboard ref={inner} label={row.label} initial={String(initial ?? '')}
        numeric={row.type === 'number'} multiline={row.type === 'textarea'}
        password={row.type === 'input' && row.password}
        maxLength={row.type === 'input' ? row.max : row.type === 'textarea' ? row.maxLength : undefined}
        onCancel={onCancel}
        validate={value => {
          if (row.type !== 'number') return;
          if (!value) return row.required ? 'Enter a number.' : undefined;
          const number = toNumber(value);
          if (!Number.isFinite(number)) return 'Enter a valid number.';
          if (row.min != null && number < row.min) return 'Minimum: ' + row.min;
          if (row.max != null && number > row.max) return 'Maximum: ' + row.max;
        }}
        onDone={value => onDone(row.type !== 'number' ? value : value ? toNumber(value) : null)} />
    );
  }

  return (
    <div className="ox-pad-editor" tabIndex={-1} ref={focusOnMount}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || !wrapKeys[event.key]) return;
        event.preventDefault();
        inner.current?.press(wrapKeys[event.key]);
      }}>
      <h2>{row.label}</h2>
      {(row.type === 'select' || row.type === 'multi-select') && <ChoiceEditor {...props} row={row} ref={inner} />}
      {(row.type === 'date' || row.type === 'date-range' || row.type === 'time') && <DateEditor {...props} row={row} ref={inner} />}
      {row.type === 'color' && <ColorEditor {...props} row={row} ref={inner} />}
    </div>
  );
});

export default PadFieldEditor;
