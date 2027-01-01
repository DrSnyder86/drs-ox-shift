import { forwardRef, useId } from 'react';
import { Select, Slider, type SelectItemProps } from '@mantine/core';
import { useController, type Control } from 'react-hook-form';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ICheckbox, ISelect, ISlider, SettingKey } from '../../typings/dialog';
import type { FormValues } from './InputDialog';
import BrandMark from '../../components/BrandMark';
import LibIcon from '../../components/LibIcon';
import './PlayerSettings.css';

// Keep UI identity independent of localized labels, server options and return order.
const settingIcons: Record<SettingKey, IconProp> = {
  notification_audio: 'bell',
  notification_position: 'display',
  interface_scale: 'up-right-and-down-left-from-center',
  interface_sounds: 'volume-high',
  interface_sound_volume: 'sliders',
  reduced_motion: 'person-walking',
  radial_position: 'bullseye',
  controller: 'gamepad',
  control_hints: 'keyboard',
  target_compact: 'minimize',
  target_quick: 'bolt',
  target_stabilize: 'crosshairs',
  locale: 'language',
};

export function SettingsTitle({ heading }: { heading: string }) {
  return (
    <div className="ox-settings-title">
      <h1><LibIcon icon="gear" fixedWidth /><span>{heading}</span></h1>
      <BrandMark variant="compact" showText />
    </div>
  );
}

export function SelectionIcon({ setting, value }: { setting: SettingKey; value: string }) {
  if (setting === 'notification_position' || setting === 'radial_position') {
    const [vertical, horizontal] = setting === 'radial_position' ? ['center', value] : value.split('-');
    const x = horizontal === 'left' ? 3 : horizontal === 'right' ? 15 : 9;
    const y = vertical === 'top' ? 3 : vertical === 'bottom' ? 11 : 7;
    return (
      <svg aria-hidden="true" className="ox-settings-position" viewBox="0 0 24 18">
        <rect x="1" y="1" width="22" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {setting === 'radial_position' ? (
          <circle cx={x + 3} cy="9" r="3" fill="currentColor" />
        ) : (
          <rect x={x} y={y} width="6" height="4" fill="currentColor" />
        )}
      </svg>
    );
  }
  const icons: Record<string, IconProp> = {
    xbox: ['fab', 'xbox'], playstation: ['fab', 'playstation'], off: 'ban',
    controller: 'gamepad', keyboard: 'keyboard', auto: 'arrows-rotate',
    mouse: 'computer-mouse', both: 'laptop',
  };
  return <LibIcon icon={setting === 'locale' ? 'globe' : icons[value] || settingIcons[setting]} fixedWidth />;
}

type ChoiceProps = SelectItemProps & { setting: SettingKey; selected?: boolean; disabled?: boolean };

const SettingChoice = forwardRef<HTMLDivElement, ChoiceProps>(
  ({ setting, label, value, selected, disabled, ...props }, ref) => (
    <div {...props} ref={ref} aria-disabled={disabled || undefined}>
      <SelectionIcon setting={setting} value={value || ''} />
      <span>{label}</span>
      {selected && <LibIcon icon="check" fixedWidth />}
    </div>
  )
);

type Props = {
  setting: SettingKey;
  row: ICheckbox | ISelect | ISlider;
  index: number;
  control: Control<FormValues>;
  error?: string;
};

export function SettingsField({ setting, row, index, control, error }: Props) {
  const id = useId();
  const { field } = useController({
    name: `test.${index}.value`,
    control,
    rules: { required: row.required },
  });
  const icon = <LibIcon icon={settingIcons[setting]} fixedWidth />;
  const label = <span className="ox-settings-label">{icon}<span>{row.label}</span></span>;
  if (row.type === 'checkbox') {
    return (
      <label className="ox-settings-toggle">
        {label}
        <span className="ox-settings-switch">
          <input {...field} type="checkbox" checked={!!field.value} disabled={row.disabled}
            onChange={(event) => field.onChange(event.currentTarget.checked)} />
          <span aria-hidden="true"><LibIcon icon={field.value ? 'check' : 'minus'} /></span>
        </span>
      </label>
    );
  }
  return (
    <>
      {row.type === 'select' ? <label id={`${id}-label`} htmlFor={id}>{label}</label> : label}
      {row.type === 'slider' ? (
        <div className="ox-settings-level ox-range">
          <Slider
            {...field}
            thumbLabel={row.label}
            min={row.min}
            max={row.max}
            step={row.step}
            label={null}
            disabled={row.disabled}
          />
          <span aria-hidden="true">{field.value}%</span>
        </div>
      ) : (
        <Select
          {...field}
          id={id}
          aria-label={row.label}
          classNames={{ dropdown: 'ox-input-dialog__picker ox-settings-picker' }}
          withinPortal={false}
          itemComponent={SettingChoice}
          maxDropdownHeight={280}
          data={row.options.map((option) => ({ ...option, setting }))}
          disabled={row.disabled}
          searchable={row.searchable}
          clearable={false}
          error={error}
          icon={<SelectionIcon setting={setting} value={field.value || ''} />}
        />
      )}
      {row.type === 'select' && row.description && <small>{row.description}</small>}
    </>
  );
}
