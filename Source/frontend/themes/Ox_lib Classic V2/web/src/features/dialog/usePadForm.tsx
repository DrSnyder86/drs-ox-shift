import React, { useLayoutEffect, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { InputProps } from '../../typings';
import type { FormValues } from './InputDialog';
import { useController } from '../../hooks/useController';
import { PadKey } from '../../components/PadHints';
import PadFieldEditor, { EditorHandle } from './PadFieldEditor';
import './PadForm.css';

type Props = {
  fields: InputProps;
  visible: boolean;
  form: UseFormReturn<FormValues>;
  submit: () => void;
  cancel: () => void;
};

export function usePadForm({ fields, form, visible, submit, cancel }: Props) {
  const { rows } = fields;
  const canCancel = fields.options?.allowCancel !== false;
  const formRef = useRef<HTMLFormElement>(null);
  const editorRef = useRef<EditorHandle>(null);
  const [editing, setEditing] = useState(false);
  // Confirm is the final stop. Back is always available unless the caller disallows it.
  const stops = rows.flatMap((row, i) => row.disabled ? [] : [i]).concat(rows.length);
  const [cursor, setCursor] = useState(0);
  const index = stops.includes(cursor) ? cursor : stops[0];
  const row = rows[index];
  const path = `test.${index}.value` as const;
  const get = () => form.getValues(path);
  const set = (value: unknown) => {
    form.setValue(path, value, { shouldTouch: true, shouldDirty: true, shouldValidate: true });
    setEditing(false);
  };
  const reset = () => { setEditing(false); setCursor(0); };
  const back = () => {
    if (editing) setEditing(false);
    else if (canCancel) cancel();
  };
  const focus = (n: number) => setCursor(n);
  const move = (delta: number) => focus(stops[(stops.indexOf(index) + delta + stops.length) % stops.length]);
  const { usingPad } = useController('input', visible, ({ action }) => {
    if (action === 'stick') return;
    if (editing) return editorRef.current?.press(action);
    if (action === 'back') return back();
    if (action === 'next') return submit();
    if (action === 'prev') return focus(stops[0]);
    if (action === 'up' || action === 'down') return move(action === 'up' ? -1 : 1);
    if (!row) {
      if (action === 'select') submit();
      return;
    }
    if (row.type === 'checkbox') return set(action === 'select' ? !get() : action === 'right');
    if (action === 'select') {
      if (row.type === 'slider') return move(1);
      return setEditing(true);
    }
    const delta = action === 'left' ? -1 : 1;
    if (row.type === 'select') {
      const options = row.options.filter(option => !option.disabled);
      if (!options.length) return;
      const at = options.findIndex(option => option.value === get());
      const next = at < 0 ? (delta > 0 ? 0 : options.length - 1) :
        (at + delta + options.length) % options.length;
      set(options[next].value);
    }
    if (row.type === 'slider' || row.type === 'number') {
      const min = row.min ?? (row.type === 'slider' ? 0 : -Infinity);
      const max = row.max ?? (row.type === 'slider' ? 100 : Infinity);
      const current = get();
      const next = current == null || current === '' ? row.min ?? 0 : Number(current) + delta * (row.step || 1);
      const precision = row.type === 'number' ? row.precision ?? 10 : 10;
      set(Math.min(max, Math.max(min, Number(next.toFixed(Math.min(100, Math.max(0, precision)))))));
    }
  });

  useLayoutEffect(() => {
    if (!visible || editing || !usingPad) return;
    const highlight = () => {
      const target = formRef.current?.querySelector<HTMLElement>('[data-pad-current]');
      if (!target) return;
      // Avoid opening Mantine pickers merely by steering through their rows.
      // Space and the arrow keys should work immediately after D-pad navigation.
      const control = target.querySelector<HTMLElement>('[role="slider"], input[type="checkbox"]') ?? target;
      control.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    const id = requestAnimationFrame(highlight);
    return () => cancelAnimationFrame(id);
  }, [visible, editing, usingPad, index, fields]);
  const fieldProps = (i: number) => ({
    tabIndex: -1,
    'data-pad-row': i,
    'data-slider': rows[i].type === 'slider' && !rows[i].disabled || undefined,
    'data-pad-current': usingPad && !editing && i === index || undefined,
    onFocus: () => { if (!usingPad && !rows[i].disabled) focus(i); },
  });
  const change = row && ['select', 'number', 'slider'].includes(row.type);
  const verb = !row ? 'Confirm' : row.type === 'checkbox' ? 'Toggle' : row.type === 'slider' ? 'Next' :
    row.type === 'select' || row.type === 'multi-select' ? 'Choose' : 'Edit';
  const hints = !editing && (
    <div className="ox-pad-hints ox-dialog-hints ox-pad-form-hints">
      <span><PadKey name="move" /> Move</span>
      {change && <span><PadKey name="change" /> {row.type === 'slider' ? 'Adjust' : 'Change'}</span>}
      <span><PadKey name="select" /> {verb}</span>
      {canCancel && <span><PadKey name="back" /> Back</span>}
      <span><PadKey name="next" /> Done</span>
    </div>
  );
  return {
    formRef, fieldProps, focus, hints, reset, back, editing, usingPad,
    confirm: usingPad && !editing && !row,
    editor: editing && row && (
      <PadFieldEditor key={index} ref={editorRef} row={row} initial={get()} onDone={set} onCancel={back} />
    ),
  };
}

