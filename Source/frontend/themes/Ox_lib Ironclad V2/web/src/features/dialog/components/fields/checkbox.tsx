import { Checkbox } from '@mantine/core';
import { ICheckbox } from '../../../../typings/dialog';
import { useController, type Control } from 'react-hook-form';
import type { FormValues } from '../../InputDialog';

interface Props {
  error?: string;
  row: ICheckbox;
  index: number;
  control: Control<FormValues>;
}

const CheckboxField: React.FC<Props> = ({ error, row, index, control }) => {
  // A disabled box is read-only, but its value still belongs in the result array.
  const required = !!row.required && !row.disabled;
  const { field } = useController({ name: `test.${index}.value`, control, rules: { required } });
  return (
    <Checkbox
      error={error}
      aria-invalid={!!error}
      ref={field.ref}
      name={field.name}
      onBlur={field.onBlur}
      checked={!!field.value}
      onChange={(event) => field.onChange(event.currentTarget.checked)}
      labelPosition="left"
      required={required}
      label={
        <>
          {row.label}
          {required && (
            <span className="mantine-Checkbox-required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </>
      }
      disabled={row.disabled}
    />
  );
};

export default CheckboxField;
