import { Keycap } from '../../../components/Keycap';
import { Box, Group, Stack, Text } from '@mantine/core';
import { MenuPercentage, MenuProgress } from '../context/components/MenuProgress';
import React, { forwardRef } from 'react';
import CustomCheckbox from './CustomCheckbox';
import type { MenuItem } from '../../../typings';
import { isIconUrl } from '../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../components/LibIcon';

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
    const step = (previous: boolean) => {
      const icon = showKeys && item.values?.length ? (
        <Keycap name={previous ? 'ArrowLeft' : 'ArrowRight'} />
      ) : (
        <LibIcon icon={previous ? 'chevron-left' : 'chevron-right'} className="ox-list-option__chevron-icon" />
      );
      if (!browserInteractive) return icon;
      return (
        <button
          type="button"
          tabIndex={-1}
          className="ox-list-option__value-button"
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
        role={browserInteractive && item.values ? 'group' : item.checked !== undefined && !item.values ? 'checkbox' : 'button'}
        aria-label={browserInteractive && item.values ? item.label : undefined}
        aria-keyshortcuts={browserInteractive && item.values ? 'ArrowLeft ArrowRight Enter' : undefined}
        aria-checked={item.values ? undefined : checked}
        onMouseMove={browserInteractive && !selected ? onSelect : undefined}
        onFocus={browserInteractive ? onSelect : undefined}
        onClick={browserInteractive ? onActivate : undefined}
        ref={(element: HTMLDivElement | null) => {
          if (ref && typeof ref !== 'function' && ref.current) ref.current[index] = element;
        }}
      >
        <Group noWrap className="ox-list-option__content">
          <span aria-hidden="true" className="ox-menu-position">
            {String(index + 1).padStart(2, '0')}
          </span>
          {item.icon && (
            <Box className="ox-list-option__icon" data-custom-icon-color={item.iconColor ? 'true' : undefined}>
              {typeof item.icon === 'string' && isIconUrl(item.icon) ? (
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
            <Group position="apart" w="100%" noWrap className="ox-list-option__item-content">
              <Stack spacing={0} justify="space-between" className="ox-list-option__text-stack">
                <Text className="ox-list-option__label">{item.label}</Text>
                <Text className="menuText ox-list-option__value">
                  {typeof item.values[scrollIndex] === 'object'
                    ? // @ts-ignore for some reason even checking the type TS still thinks it's a string
                      item.values[scrollIndex].label
                    : item.values[scrollIndex]}
                </Text>
              </Stack>
              <Group spacing={1} position="center" className="ox-list-option__value-controls">
                {step(true)}
                <Text className="ox-list-option__scroll-index-value">
                  {scrollIndex + 1}/{item.values.length}
                </Text>
                {step(false)}
              </Group>
            </Group>
          ) : item.checked !== undefined ? (
            <Group position="apart" w="100%" noWrap className="ox-list-option__item-content">
              <Text className="menuHeader ox-list-option__label">{item.label}</Text>
              <CustomCheckbox checked={checked} />
            </Group>
          ) : item.progress !== undefined ? (
            <Stack className="ox-list-option__progress-stack" spacing={0}>
              <Group noWrap spacing={8}>
                <Text className="ox-list-option__label">{item.label}</Text>
                <MenuPercentage value={item.progress} />
              </Group>
              <MenuProgress label={item.label} value={item.progress} color={item.colorScheme} />
            </Stack>
          ) : (
            <Text className="menuHeader ox-list-option__label">{item.label}</Text>
          )}
        </Group>
      </Box>
    );
  }
);

export default React.memo(ListItem);
