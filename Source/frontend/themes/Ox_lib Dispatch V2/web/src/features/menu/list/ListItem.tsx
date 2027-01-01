import { Keycap } from '../../../components/Keycap';
import { MenuPercentage, MenuProgress } from '../context/components/MenuProgress';
import React, { forwardRef } from 'react';
import CustomCheckbox from './CustomCheckbox';
import type { MenuItem } from '../../../typings';
import { isIconUrl } from '../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../components/LibIcon';

interface Props {
  item: MenuItem;
  descriptionId?: string;
  selected: boolean;
  showKeys: boolean;
  index: number;
  scrollIndex: number;
  checked: boolean;
  browserInteractive: boolean;
  onSelect: () => void;
  onActivate: () => void;
  onPreviousValue: () => void;
  onNextValue: () => void;
}

const ListItem = forwardRef<Array<HTMLDivElement | null>, Props>(
  (
    {
      item,
      index,
      selected,
      showKeys,
      descriptionId,
      scrollIndex,
      checked,
      browserInteractive,
      onSelect,
      onActivate,
      onPreviousValue,
      onNextValue,
    },
    ref
  ) => {
    const values = item.values;
    const value = values?.[scrollIndex];
    const checkbox = !values && item.checked !== undefined;
    const progress = !values && !checkbox ? item.progress : undefined;
    const stepper = (direction: 'Previous' | 'Next') => {
      const arrow = showKeys && values?.length ? (
        <Keycap name={direction === 'Previous' ? 'ArrowLeft' : 'ArrowRight'} />
      ) : (
        <LibIcon icon={direction === 'Previous' ? 'chevron-left' : 'chevron-right'} />
      );
      if (!browserInteractive) return <span>{arrow}</span>;
      return (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`${direction} ${item.label} value`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation();
            if (direction === 'Previous') onPreviousValue();
            else onNextValue();
          }}
        >
          {arrow}
        </button>
      );
    };

    return (
      <div
        tabIndex={selected ? 0 : -1}
        className="ox-list-option"
        data-active={selected || undefined}
        role={checkbox ? 'checkbox' : browserInteractive && values ? 'group' : 'button'}
        aria-label={browserInteractive && item.values ? item.label : undefined}
        aria-keyshortcuts={browserInteractive && item.values ? 'ArrowLeft ArrowRight Enter' : undefined}
        aria-checked={checkbox ? checked : undefined}
        aria-describedby={descriptionId}
        onMouseMove={browserInteractive && !selected ? onSelect : undefined}
        onFocus={browserInteractive ? onSelect : undefined}
        onClick={browserInteractive ? onActivate : undefined}
        ref={(element) => {
          if (ref && typeof ref !== 'function' && ref.current) ref.current[index] = element;
        }}
      >
        <span className="ox-list-option__icon" style={{ color: item.iconColor }} aria-hidden="true">
          {!item.icon ? (
            <span className="ox-menu-waypoint" />
          ) : typeof item.icon === 'string' && isIconUrl(item.icon) ? (
            <img src={item.icon} alt="" />
          ) : (
            <LibIcon icon={item.icon as IconProp} fixedWidth animation={item.iconAnimation} />
          )}
        </span>
        <div className="ox-list-option__content">
          <div className="ox-list-option__line">
            <span className="ox-list-option__label">{item.label}</span>
            {progress !== undefined && <MenuPercentage value={progress} />}
          </div>
          {progress !== undefined && <MenuProgress label={item.label} value={progress} color={item.colorScheme} />}
          {values && <span className="ox-list-option__value">{typeof value === 'object' ? value.label : value}</span>}
        </div>
        {checkbox && <CustomCheckbox checked={checked} />}
        {values && (
          <div className="ox-list-option__stepper">
            {stepper('Previous')}
            <span>
              {scrollIndex + 1}/{values.length}
            </span>
            {stepper('Next')}
          </div>
        )}
      </div>
    );
  }
);

export default React.memo(ListItem);
