import { Slider } from '@mantine/core';
import { ISlider } from '../../../../typings/dialog';
import { Control, useController } from 'react-hook-form';
import { FormValues } from '../../InputDialog';

interface Props {
  row: ISlider;
  index: number;
  control: Control<FormValues>;
}

const SliderField: React.FC<Props> = (props) => {
  const controller = useController({
    name: `test.${props.index}.value`,
    control: props.control,
    defaultValue: props.row.default ?? props.row.min ?? 0,
  });

  return (
    <div className="ox-range" data-disabled={props.row.disabled || undefined}>
      <div className="ox-range__header">
        <span>{props.row.label}</span>
        <span aria-hidden="true">{controller.field.value}</span>
      </div>
      <Slider
        thumbLabel={props.row.label}
        label={null}
        value={controller.field.value}
        name={controller.field.name}
        ref={controller.field.ref}
        onBlur={controller.field.onBlur}
        onChange={controller.field.onChange}
        defaultValue={props.row.default ?? props.row.min ?? 0}
        min={props.row.min}
        max={props.row.max}
        step={props.row.step}
        disabled={props.row.disabled}
      />
      <div className="ox-range__bounds" aria-hidden="true">
        <span>{props.row.min ?? 0}</span>
        <span>{props.row.max ?? 100}</span>
      </div>
    </div>
  );
};

export default SliderField;
