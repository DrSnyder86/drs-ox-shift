import { DesktopHints, MouseKey } from '../../components/MouseHints';
import React, { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { PadKey } from '../../components/PadHints';
import { Keycap } from '../../components/Keycap';
import { useControlHints, type PadAction } from '../../hooks/useController';
import './PadKeyboard.css';

interface Props {
  label: string;
  initial: string;
  password?: boolean;
  multiline?: boolean;
  numeric?: boolean;
  validate?: (value: string) => string | undefined;
  maxLength?: number;
  onDone: (value: string) => void;
  onCancel: () => void;
}

const letters = ['qwertyuiop', "asdfghjkl'", 'zxcvbnm,.-'];
const symbols = ['!@#$%^&*()', '~`_+=[]{}|', '\\:;"/?<>.,'];

// Only commit the draft on Done. Passwords live in a native masked input, not a text preview.
const PadKeyboard = React.forwardRef<{ press: (action: PadAction) => void }, Props>(
  ({ label, initial, password, multiline, numeric, maxLength, validate, onDone, onCancel }, ref) => {
    const hints = useControlHints(true);
    const input = useRef<HTMLInputElement>(null);
    const textarea = useRef<HTMLTextAreaElement>(null);
    const editor = multiline ? textarea : input;
    const selected = useRef<HTMLButtonElement>(null);
    const [pressed, setPressed] = useState<string>();
    const release = useRef<number>();
    React.useEffect(() => () => window.clearTimeout(release.current), []);

    const [shift, setShift] = useState(false);
    const [punctuation, setPunctuation] = useState(false);
    const [error, setError] = useState('');
    const [[row, col], point] = useState([0, 0]);
    const rows = numeric
      ? ['123', '456', '789', '-0.'].map((line) => [...line])
      : [
          [...'1234567890'],
          ...(punctuation ? symbols : letters).map((line) => [...(shift ? line.toUpperCase() : line)]),
          [punctuation ? 'ABC' : '#+=', 'Space', ...(multiline ? ['Return'] : []), 'Shift'],
        ];
    rows.push(['Clear', 'Delete', 'Back', 'Done']);

    useLayoutEffect(() => {
      const field = editor.current;
      if (!field) return;
      field.value = initial;
      field.focus({ preventScroll: true });
      field.setSelectionRange(initial.length, initial.length);
    }, [editor, initial]);

    useLayoutEffect(() => {
      selected.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [row, col]);

    const choose = (key: string) => {
      const field = editor.current;
      if (!field) return;
      setError('');
      if (key !== 'Back' && key !== 'Done') {
        window.clearTimeout(release.current);
        setPressed(key);
        release.current = window.setTimeout(() => setPressed(undefined), 95);
      }
      if (key === 'Back') return onCancel();
      if (key === 'Done') {
        if (numeric && field.value && !/^-?(?:\d+\.?\d*|\.\d+)$/.test(field.value)) {
          return setError('Enter a number.');
        }
        const message = validate?.(field.value);
        if (message) return setError(message);
        return onDone(field.value);
      }
      if (key === 'Shift') {
        setPunctuation(false);
        return setShift(!shift);
      }
      if (key === '#+=' || key === 'ABC') return setPunctuation(!punctuation);

      field.focus({ preventScroll: true });
      let start = field.selectionStart ?? field.value.length;
      let end = field.selectionEnd ?? start;
      let insert = key === 'Space' ? ' ' : key === 'Return' ? '\n' : key;
      if (key === 'Clear') {
        start = 0;
        end = field.value.length;
        insert = '';
      } else if (key === 'Delete') {
        // Backspace must not leave half of a pasted Unicode character.
        if (start === end && start > 0) start -= Array.from(field.value.slice(0, start)).pop()!.length;
        insert = '';
      } else if (numeric && key === '-') {
        insert = field.value.startsWith('-') ? field.value.slice(1) : '-' + field.value;
        start = 0;
        end = field.value.length;
      }
      if (insert && maxLength !== undefined && field.value.length - (end - start) + insert.length > maxLength) {
        return setError('Character limit reached.');
      }
      field.setRangeText(insert, start, end, 'end');
      if (field.selectionEnd === field.value.length) {
        field.scrollLeft = field.scrollWidth;
        field.scrollTop = field.scrollHeight;
      }
    };

    useImperativeHandle(ref, () => ({
      press(action: PadAction) {
        if (action === 'back') return onCancel();
        if (action === 'prev') return choose('Delete');
        if (action === 'next') return choose('Done');
        if (action === 'select') return choose(rows[row][col]);
        if (action === 'stick') return;
        const width = rows[row].length;
        if (action === 'left' || action === 'right') {
          point([row, (col + (action === 'left' ? -1 : 1) + width) % width]);
        } else {
          const next = (row + (action === 'up' ? -1 : 1) + rows.length) % rows.length;
          point([next, Math.round((col * (rows[next].length - 1)) / (width - 1))]);
        }
      },
    }));

    const common = {
      className: 'ox-pad-keyboard__value',
      autoComplete: 'off',
      maxLength,
      spellCheck: false,
      onChange: () => setError(''),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
        if (multiline && !event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) choose('Done');
      },
    };

    return (
      <div className="ox-pad-keyboard">
        <label>
          {label}
          {multiline ? (
            <textarea ref={textarea} rows={2} {...common} />
          ) : (
            <input ref={input} type={password ? 'password' : 'text'} inputMode={numeric ? 'decimal' : 'text'} {...common} />
          )}
        </label>
        {error && <span role="alert">{error}</span>}
        {rows.map((line, y) => (
          <div className="ox-pad-keyboard__row" key={y}>
            {line.map((key, x) => (
              <button
                key={x}
                type="button"
                ref={y === row && x === col ? selected : undefined}
                className="ox-key-button"
                data-char={key}
                data-down={pressed === key || undefined}
                data-selected={(y === row && x === col) || undefined}
                aria-pressed={key === 'Shift' ? shift && !punctuation : undefined}
                onMouseDown={(event) => event.preventDefault()}
                onFocus={() => point([y, x])}
                onClick={() => { point([y, x]); choose(key); }}
              >
                <span>{key}</span>
              </button>
            ))}
          </div>
        ))}
        {hints === 'controller' && (
          <div className="ox-pad-hints ox-dialog-hints">
            <span><PadKey name="move" /><PadKey name="change" /> Move</span>
            <span><PadKey name="select" /> Key</span>
            <span><PadKey name="prev" /> Del</span>
            <span><PadKey name="back" /> Back</span>
            <span><PadKey name="next" /> Done</span>
          </div>
        )}
        {hints === 'keyboard' && (
          <DesktopHints scrollSelector=".ox-pad-keyboard__row" className="ox-key-hints ox-dialog-hints">
            <span><Keycap name="Tab" /> Move</span>
            <span>{multiline && <Keycap name="Ctrl" />}<Keycap name="Enter" /><MouseKey button="left" /> Done</span>
            <span><Keycap name="Esc" /> Back</span>
          </DesktopHints>
        )}
      </div>
    );
  }
);

export default PadKeyboard;
