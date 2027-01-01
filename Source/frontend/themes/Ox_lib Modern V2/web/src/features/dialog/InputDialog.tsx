import { SettingsField, SettingsTitle } from './SettingsField';
import LibIcon from '../../components/LibIcon';
import { usePadForm } from './usePadForm';
import { DialogKeyHints, fieldAction } from './DialogKeyHints';
import { useControlHints } from '../../hooks/useController';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { useLocales } from '../../providers/LocaleProvider';
import { fetchNui } from '../../utils/fetchNui';
import type { InputProps } from '../../typings';
import { OptionValue } from '../../typings';
import InputField from './components/fields/input';
import CheckboxField from './components/fields/checkbox';
import SelectField from './components/fields/select';
import NumberField from './components/fields/number';
import SliderField from './components/fields/slider';
import { useFieldArray, useForm } from 'react-hook-form';
import ColorField from './components/fields/color';
import DateField from './components/fields/date';
import TextareaField from './components/fields/textarea';
import TimeField from './components/fields/time';
import dayjs from 'dayjs';
import { activeThemePreset } from '../../theme/presets';
import { useOxReducedMotion } from '../../hooks/useOxReducedMotion';
import BrandedHeading from '../../components/BrandedHeading';
import './Dialogs.css';

export type FormValues = {
  test: {
    value: any;
  }[];
};

const InputDialog: React.FC = () => {
  const [fields, setFields] = React.useState<InputProps>({
    heading: '',
    rows: [{ type: 'input', label: '' }],
  });
  const [visible, setVisible] = React.useState(false);
  const [action, setAction] = React.useState<ReturnType<typeof fieldAction>>();
  const { locale } = useLocales();
  const hints = useControlHints(true);
  const settings = fields.options?.playerSettings === true;
  const closeTimeout = React.useRef<number | null>(null);
  const reducedMotion = useOxReducedMotion();

  const form = useForm<FormValues>();
  const { errors } = form.formState;
  // Optional keys in the existing locale's ui section. Old locale files need no migration.
  const messages = locale.ui as typeof locale.ui &
    Partial<Record<'required' | 'invalid' | 'minLength' | 'maxLength' | 'min' | 'max', string>>;

  const getError = (row: InputProps['rows'][number], index: number) => {
    const error = errors.test?.[index]?.value;
    if (!error) return undefined;
    if (error.type === 'required') return messages.required || 'This field is required.';
    if (row.type === 'input' || row.type === 'textarea') {
      const min = row.type === 'input' ? row.min : row.minLength;
      const max = row.type === 'input' ? row.max : row.maxLength;
      if (error.type === 'minLength') return (messages.minLength || 'Minimum length: %s').replace('%s', String(min));
      if (error.type === 'maxLength') return (messages.maxLength || 'Maximum length: %s').replace('%s', String(max));
    }
    if (row.type === 'number' || row.type === 'date') {
      if (error.type === 'min') return (messages.min || 'Minimum: %s').replace('%s', String(row.min));
      if (error.type === 'max') return (messages.max || 'Maximum: %s').replace('%s', String(row.max));
    }
    return messages.invalid || 'Check this value.';
  };
  const fieldForm = useFieldArray({
    control: form.control,
    name: 'test',
  });

  useNuiEvent<InputProps>('openDialog', (data) => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    form.reset();
    fieldForm.remove();

    pad.reset();
    setAction(undefined);
    setFields(data);
    setVisible(true);
    data.rows.forEach((row, index) => {
      fieldForm.insert(
        index,
        {
          value:
            row.type !== 'checkbox'
              ? row.type === 'date' || row.type === 'date-range' || row.type === 'time'
                ? // Set date to current one if default is set to true
                  row.default === true
                  ? new Date().getTime()
                  : Array.isArray(row.default)
                  ? row.default.map((date) => new Date(date).getTime())
                  : row.default && new Date(row.default).getTime()
                : row.default
              : row.checked ?? false,
        },
        // Let the dialog focus the first field instead of scrolling to each inserted row.
        { shouldFocus: false }
      );
      // Backwards compat with new Select data type
      if (row.type === 'select' || row.type === 'multi-select') {
        row.options = row.options.map((option) =>
          !option.label ? { ...option, label: option.value } : option
        ) as Array<OptionValue>;
      }
    });
  });

  useNuiEvent('closeInputDialog', () => handleClose(true));

  const handleClose = (dontPost?: boolean) => {
    pad.reset();
    setVisible(false);
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
    }
    closeTimeout.current = window.setTimeout(() => {
      form.reset();
      fieldForm.remove();
      closeTimeout.current = null;
      if (!dontPost) {
        fetchNui('inputData');
      }
    }, 200);
  };

  const onSubmit = form.handleSubmit((data) => {
    if (!visible || closeTimeout.current) return;
    setVisible(false);
    const values: any[] = [];
    for (let i = 0; i < fields.rows.length; i++) {
      const row = fields.rows[i];

      if ((row.type === 'date' || row.type === 'date-range') && row.returnString) {
        if (!data.test[i]) continue;
        const value = data.test[i].value;
        const format = (date: number | null) => date == null ? date : dayjs(date).format(row.format || 'DD/MM/YYYY');
        data.test[i].value = Array.isArray(value) ? value.map(format) : format(value);
      }
    }
    Object.values(data.test).forEach((obj: { value: any }) => values.push(obj.value));
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
    }
    closeTimeout.current = window.setTimeout(() => {
      form.reset();
      fieldForm.remove();
      closeTimeout.current = null;
      fetchNui('inputData', values);
    }, 200);
  }, (invalid) => {
    const first = fields.rows.findIndex((row, i) => !row.disabled && invalid.test?.[i]?.value);
    if (first >= 0) pad.focus(first);
  });

  const pad = usePadForm({ fields, visible, form, submit: () => void onSubmit(), cancel: () => handleClose() });

  return (
    <>
      <Modal
        className="ox-input-dialog"
        data-player-settings={settings || undefined}
        data-controller={pad.usingPad || undefined}
        classNames={{
          modal: 'ox-input-dialog__panel',
          header: 'ox-input-dialog__header',
          title: 'ox-input-dialog__title',
          body: 'ox-input-dialog__body',
        }}
        opened={visible}
        trapFocus={!((import.meta.env.DEV || import.meta.env.MODE === 'preview') && pad.usingPad && document.querySelector('.ox-pad-test'))}
        onClose={pad.back}
        centered
        closeOnEscape={pad.editing || fields.options?.allowCancel !== false}
        closeOnClickOutside={false}
        size={fields.options?.size || 'sm'}
        styles={{
          header: {
            marginRight: 0,
          },
          title: {
            width: '100%',
            marginRight: 0,
            color: 'var(--ox-text)',
            fontFamily: 'var(--ox-heading-font)',
            textAlign: 'center',
            fontSize: 'var(--ox-title-size)',
            fontWeight: 800,
            letterSpacing: 'var(--ox-heading-letter-spacing)',
            textTransform: activeThemePreset.headingTransform,
          },
        }}
        title={
          settings ? <SettingsTitle heading={fields.heading} /> : (
            <BrandedHeading>
              <Text>{fields.heading}</Text>
            </BrandedHeading>
          )
        }
        withCloseButton={false}
        overlayOpacity={0.5}
        transition={reducedMotion ? 'fade' : activeThemePreset.motion.modalTransition}
        transitionDuration={reducedMotion ? 0 : Math.round(activeThemePreset.motion.enterDuration * 1000)}
        exitTransitionDuration={reducedMotion ? 0 : Math.round(activeThemePreset.motion.exitDuration * 1000)}
        transitionTimingFunction="var(--ox-ease-standard)"
      >
        {pad.editor}
        <form
          ref={pad.formRef}
          hidden={pad.editing}
          className="ox-input-dialog__form"
          noValidate
          onSubmit={onSubmit}
          onFocus={(event) => setAction(fieldAction(event.target))}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setAction(undefined);
          }}
        >
          <Stack className="ox-input-dialog__fields">
            {fieldForm.fields.map((item, index) => {
              const row = fields.rows[index];
              const error = getError(row, index);
              if (settings && row.setting && (row.type === 'checkbox' || row.type === 'slider' || row.type === 'select')) {
                return (
                  <React.Fragment key={item.id}>
                    {row.section && (
                      <h2 className="ox-settings-section"><LibIcon icon="bullseye" fixedWidth />{row.section}</h2>
                    )}
                    <div {...pad.fieldProps(index)} data-setting={row.setting}>
                      <SettingsField setting={row.setting} row={row} index={index} control={form.control} error={error} />
                    </div>
                  </React.Fragment>
                );
              }
              return (
                <div key={item.id} {...pad.fieldProps(index)}>
                  {row.type === 'input' && (
                    <InputField
                      error={error}
                      register={form.register(`test.${index}.value`, {
                        required: row.required,
                        minLength: row.min,
                        maxLength: row.max,
                      })}
                      row={row}
                      index={index}
                    />
                  )}
                  {row.type === 'checkbox' && (
                    <CheckboxField
                      error={error}
                      control={form.control}
                      row={row}
                      index={index}
                    />
                  )}
                  {(row.type === 'select' || row.type === 'multi-select') && (
                    <SelectField error={error} row={row} index={index} control={form.control} />
                  )}
                  {row.type === 'number' && (
                    <NumberField error={error} control={form.control} row={row} index={index} />
                  )}
                  {row.type === 'slider' && <SliderField control={form.control} row={row} index={index} />}
                  {row.type === 'color' && <ColorField error={error} control={form.control} row={row} index={index} />}
                  {row.type === 'time' && <TimeField error={error} control={form.control} row={row} index={index} />}
                  {row.type === 'date' || row.type === 'date-range' ? (
                    <DateField error={error} control={form.control} row={row} index={index} />
                  ) : null}
                  {row.type === 'textarea' && (
                    <TextareaField
                      error={error}
                      register={form.register(`test.${index}.value`, {
                        required: row.required,
                        minLength: row.minLength,
                        maxLength: row.maxLength,
                      })}
                      row={row}
                      index={index}
                    />
                  )}
                </div>
              );
            })}
          </Stack>
          <Group className="ox-input-dialog__actions" position="right" spacing={10}>
            <Button variant="default" onClick={() => handleClose()} disabled={fields.options?.allowCancel === false}>
              {settings && <LibIcon icon="xmark" fixedWidth />}{locale.ui.cancel}
            </Button>
            <Button variant="light" type="submit" data-pad-current={pad.confirm || undefined}>
              {settings && <LibIcon icon="check" fixedWidth />}{locale.ui.confirm}
            </Button>
          </Group>
          {!pad.editing && hints === 'keyboard' && (
            <DialogKeyHints scrollSelector=".ox-input-dialog__fields" action={action} canCancel={fields.options?.allowCancel !== false} />
          )}
          {hints === 'controller' && pad.hints}
        </form>
      </Modal>
    </>
  );
};

export default InputDialog;
