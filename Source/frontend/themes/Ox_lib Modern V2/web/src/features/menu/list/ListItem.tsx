import { Keycap } from '../../../components/Keycap';
import { Box, Group, Stack, Text } from '@mantine/core';
import { MenuPercentage, MenuProgress } from '../context/components/MenuProgress';
import React, { forwardRef } from 'react';
import CustomCheckbox from './CustomCheckbox';
import type { MenuItem } from '../../../typings';
import { isIconUrl } from '../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../components/LibIcon';
import { activeThemeName } from '../../../theme/presets';

interface Props {
  item: MenuItem;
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
    const value = item.values?.[scrollIndex];
    const hasStepButtons = browserInteractive && Array.isArray(item.values);
    const step = (previous: boolean) => {
      const icon = showKeys && item.values?.length ? (
        <Keycap name={previous ? 'ArrowLeft' : 'ArrowRight'} />
      ) : (
        <LibIcon icon={previous ? 'chevron-left' : 'chevron-right'} className="ox-list-option__chevron" />
      );
      if (!hasStepButtons) return icon;
      return (
        <button
          type="button"
          tabIndex={-1}
          className="ox-list-option__step"
          aria-label={`${previous ? 'Previous' : 'Next'} ${item.label} value`}
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation();
            if (previous) onPreviousValue();
            else onNextValue();
          }}
        >
          {icon}
        </button>
      );
    };

    return (
      <Box
        tabIndex={selected ? 0 : -1}
        className="ox-list-option"
        data-selected={selected || undefined}
        key={`item-${index}`}
        role={hasStepButtons ? 'group' : item.checked !== undefined && !item.values ? 'checkbox' : 'button'}
        aria-label={hasStepButtons ? item.label : undefined}
        aria-keyshortcuts={hasStepButtons ? 'ArrowLeft ArrowRight Enter' : undefined}
        aria-checked={item.checked !== undefined && !item.values ? checked : undefined}
        onMouseMove={browserInteractive && !selected ? onSelect : undefined}
        onFocus={browserInteractive ? onSelect : undefined}
        onClick={browserInteractive ? onActivate : undefined}
        ref={(element: HTMLDivElement | null) => {
          if (ref && typeof ref !== 'function' && ref.current) ref.current[index] = element;
        }}
      >
        <Group spacing={12} noWrap className="ox-list-option__content">
          {(item.icon || ['modern', 'dispatch', 'workhorse', 'nexus'].includes(activeThemeName)) && (
            <Box className="ox-list-option__icon" data-custom-icon-color={item.iconColor ? 'true' : undefined}>
              {!item.icon ? (
                <span className="ox-option-marker ox-modern-option-dot" aria-hidden="true" />
              ) : typeof item.icon === 'string' && isIconUrl(item.icon) ? (
                <img src={item.icon} alt="" />
              ) : (
                <LibIcon
                  icon={item.icon as IconProp}
                  style={{ color: item.iconColor }}
                  fixedWidth
                  animation={item.iconAnimation}
                />
              )}
            </Box>
          )}
          {Array.isArray(item.values) ? (
            <Group position="apart" w="100%" noWrap className="ox-list-option__body">
              <Stack spacing={0} justify="space-between" className="ox-list-option__copy">
                <Text className="ox-list-option__label">{item.label}</Text>
                <Text className="ox-list-option__value">{typeof value === 'object' ? value.label : value}</Text>
              </Stack>
              <Group spacing={1} position="center" className="ox-list-option__controls">
                {step(true)}
                <Text className="ox-list-option__index">
                  {scrollIndex + 1}/{item.values.length}
                </Text>
                {step(false)}
              </Group>
            </Group>
          ) : item.checked !== undefined ? (
            <Group position="apart" w="100%" noWrap className="ox-list-option__body">
              <Text className="ox-list-option__label">{item.label}</Text>
              <CustomCheckbox checked={checked} />
            </Group>
          ) : item.progress !== undefined ? (
            <Stack className="ox-list-option__progress" spacing={0}>
              <Group noWrap spacing={8}>
                <Text className="ox-list-option__label">{item.label}</Text>
                <MenuPercentage value={item.progress} />
              </Group>
              <MenuProgress label={item.label} value={item.progress} color={item.colorScheme} />
            </Stack>
          ) : (
            <Text className="ox-list-option__label">{item.label}</Text>
          )}
        </Group>
      </Box>
    );
  }
);

export default React.memo(ListItem);
