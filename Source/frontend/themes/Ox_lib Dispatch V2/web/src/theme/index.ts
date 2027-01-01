import { MantineThemeOverride } from '@mantine/core';
import { activeThemePreset } from './presets';

const panel = 'var(--ox-panel)';

const inputStyles = {
  label: {
    color: 'var(--ox-text)',
    fontFamily: 'var(--ox-heading-font)',
    fontSize: 'var(--ox-label-size)',
    fontWeight: 700,
    letterSpacing: 'var(--ox-heading-letter-spacing)',
  },
  description: {
    color: 'var(--ox-text-muted)',
    fontSize: 'var(--ox-detail-size)',
  },
  error: {
    color: 'var(--ox-error)',
  },
  input: {
    color: 'var(--ox-text)',
    background: 'var(--ox-surface)',
    border: 'var(--ox-border-width) solid var(--ox-border-soft)',
    borderRadius: 'var(--ox-radius-control)',
    fontFamily: 'var(--ox-ui-font)',
    fontWeight: 600,
    letterSpacing: 'var(--ox-body-letter-spacing)',
    transition:
      'border-color var(--ox-motion-fast) var(--ox-ease-standard), box-shadow var(--ox-motion-fast) var(--ox-ease-standard)',
    '&::placeholder': {
      color: 'var(--ox-placeholder)',
    },
    '&:focus, &:focus-within': {
      borderColor: 'var(--ox-border)',
      boxShadow: 'var(--ox-focus-ring)',
    },
    '&:disabled': {
      color: 'var(--ox-text-disabled)',
      background: 'var(--ox-surface-disabled)',
      borderColor: 'var(--ox-border-disabled)',
    },
  },
  icon: {
    color: 'var(--ox-text)',
  },
};

const dropdownStyles = {
  color: 'var(--ox-text)',
  border: 'var(--ox-border-width) solid var(--ox-border-soft)',
  borderRadius: 'var(--ox-radius-control)',
  background: panel,
  boxShadow: 'var(--ox-shadow)',
};

const selectableItemStyles = {
  color: 'var(--ox-text)',
  borderRadius: 'var(--ox-radius-small)',
  transition:
    'color var(--ox-motion-fast) var(--ox-ease-standard), background var(--ox-motion-fast) var(--ox-ease-standard)',
  '&[data-selected]': {
    color: 'var(--ox-on-accent)',
    background: 'var(--ox-accent)',
  },
  '&[data-hovered]': {
    background: 'var(--ox-hover)',
  },
};

const dateStyles = {
  ...inputStyles,
  dropdown: dropdownStyles,
  calendarHeaderControl: {
    color: 'var(--ox-text)',
    borderRadius: 'var(--ox-radius-small)',
    '&:hover': {
      background: 'var(--ox-hover)',
    },
  },
  calendarHeaderLevel: {
    color: 'var(--ox-text)',
    fontFamily: 'var(--ox-heading-font)',
    letterSpacing: 'var(--ox-heading-letter-spacing)',
    '&:hover': {
      background: 'var(--ox-hover)',
    },
  },
  weekday: {
    color: 'var(--ox-text-muted)',
  },
  day: {
    color: 'var(--ox-text)',
    borderRadius: 'var(--ox-radius-small)',
    '&:hover': {
      background: 'var(--ox-hover)',
    },
    '&[data-selected]': {
      color: 'var(--ox-on-accent)',
      background: 'var(--ox-accent)',
    },
    '&[data-outside]': {
      color: 'var(--ox-text-disabled)',
    },
  },
};

export const theme: MantineThemeOverride = {
  colorScheme: 'dark',
  fontFamily: 'var(--ox-ui-font)',
  fontFamilyMonospace: "'Roboto Mono', 'Consolas', monospace",
  headings: {
    fontFamily: 'var(--ox-heading-font)',
    fontWeight: 800,
  },
  primaryColor: 'brand',
  primaryShade: 0,
  defaultRadius: 'sm',
  colors: {
    brand: activeThemePreset.primary,
    blue: activeThemePreset.primary,
    gray: activeThemePreset.primary,
    dark: activeThemePreset.dark,
  },
  shadows: {
    xs: 'var(--ox-focus-ring)',
    sm: 'var(--ox-glow)',
    md: 'var(--ox-shadow)',
    lg: 'var(--ox-shadow)',
    xl: 'var(--ox-shadow)',
  },
  globalStyles: () => ({
    body: {
      color: 'var(--ox-text)',
    },
    a: {
      color: 'var(--ox-accent)',
      textDecorationColor: 'var(--ox-border-soft)',
    },
    code: {
      color: 'var(--ox-accent)',
      border: 'var(--ox-border-width) solid var(--ox-border-soft)',
      borderRadius: 'var(--ox-radius-small)',
      background: 'var(--ox-accent-soft)',
      padding: '0.08em 0.32em',
    },
    blockquote: {
      color: 'var(--ox-text-muted)',
      borderLeft: '3px solid var(--ox-accent-alt)',
      marginLeft: 0,
      paddingLeft: '0.9em',
    },
    hr: {
      borderColor: 'var(--ox-border-soft)',
    },
  }),
  components: {
    Button: {
      styles: {
        root: {
          color: 'var(--ox-text)',
          border: 'var(--ox-border-width) solid var(--ox-border-soft)',
          borderRadius: 'var(--ox-radius-control)',
          background: 'var(--ox-surface)',
          fontFamily: 'var(--ox-heading-font)',
          fontWeight: 800,
          letterSpacing: 'var(--ox-heading-letter-spacing)',
          textTransform: activeThemePreset.headingTransform,
          transition:
            'color var(--ox-motion-fast) var(--ox-ease-standard), background var(--ox-motion-fast) var(--ox-ease-standard), border-color var(--ox-motion-fast) var(--ox-ease-standard), box-shadow var(--ox-motion-fast) var(--ox-ease-standard), transform var(--ox-motion-fast) var(--ox-ease-standard)',
          '&:hover': {
            color: 'var(--ox-on-accent)',
            background: 'var(--ox-accent)',
            borderColor: 'var(--ox-border)',
            boxShadow: 'var(--ox-glow)',
            transform: 'var(--ox-hover-transform)',
          },
          '&:active': {
            transform: 'var(--ox-active-transform)',
          },
          '&:disabled, &[data-disabled]': {
            color: 'var(--ox-text-disabled)',
            background: 'var(--ox-surface-disabled)',
            borderColor: 'var(--ox-border-disabled)',
            boxShadow: 'none',
            transform: 'none',
          },
        },
      },
    },
    ActionIcon: {
      styles: {
        root: {
          color: 'var(--ox-text)',
          border: 'var(--ox-border-width) solid var(--ox-border-soft)',
          borderRadius: 'var(--ox-radius-control)',
          background: 'var(--ox-surface)',
          transition:
            'color var(--ox-motion-fast) var(--ox-ease-standard), background var(--ox-motion-fast) var(--ox-ease-standard), transform var(--ox-motion-fast) var(--ox-ease-standard)',
          '&:hover': {
            color: 'var(--ox-on-accent)',
            background: 'var(--ox-accent)',
            transform: 'var(--ox-hover-transform)',
          },
          '&:active': {
            transform: 'var(--ox-active-transform)',
          },
          '&:disabled, &[data-disabled]': {
            color: 'var(--ox-text-disabled)',
            background: 'var(--ox-surface-disabled)',
            borderColor: 'var(--ox-border-disabled)',
            boxShadow: 'none',
            transform: 'none',
          },
        },
      },
    },
    Modal: {
      styles: {
        overlay: {
          background: 'var(--ox-overlay)',
        },
        modal: {
          color: 'var(--ox-text)',
          border: 'var(--ox-border-width) solid var(--ox-frame-border)',
          borderRadius: 'var(--ox-radius-panel)',
          background: panel,
          boxShadow: 'var(--ox-shadow)',
        },
        header: {
          background: 'transparent',
          marginBottom: '1vh',
        },
        title: {
          width: '100%',
          color: 'var(--ox-text)',
          fontFamily: 'var(--ox-heading-font)',
          textAlign: 'center',
          fontSize: 'var(--ox-title-size)',
          fontWeight: 800,
          letterSpacing: 'var(--ox-heading-letter-spacing)',
          textTransform: activeThemePreset.headingTransform,
        },
        body: {
          color: 'var(--ox-text-muted)',
        },
      },
    },
    Drawer: {
      styles: {
        drawer: {
          color: 'var(--ox-text)',
          borderRight: 'var(--ox-border-width) solid var(--ox-frame-border)',
          background: panel,
          boxShadow: 'var(--ox-shadow)',
        },
        header: {
          background: 'transparent',
        },
        title: {
          color: 'var(--ox-text)',
          fontFamily: 'var(--ox-heading-font)',
          fontWeight: 800,
        },
        closeButton: {
          color: 'var(--ox-text)',
          '&:hover': {
            color: 'var(--ox-on-accent)',
            background: 'var(--ox-accent)',
          },
        },
      },
    },
    Tooltip: {
      styles: {
        tooltip: dropdownStyles,
      },
    },
    HoverCard: {
      styles: {
        dropdown: dropdownStyles,
      },
    },
    Popover: {
      styles: {
        dropdown: dropdownStyles,
      },
    },
    TextInput: { styles: inputStyles },
    PasswordInput: { styles: inputStyles },
    Textarea: { styles: inputStyles },
    ColorInput: {
      styles: {
        ...inputStyles,
        dropdown: dropdownStyles,
      },
    },
    NumberInput: {
      styles: {
        ...inputStyles,
        control: {
          color: 'var(--ox-text)',
          borderColor: 'var(--ox-border-soft)',
          background: 'var(--ox-accent-soft)',
          '&:hover': {
            background: 'var(--ox-hover)',
          },
        },
      },
    },
    Select: {
      styles: {
        ...inputStyles,
        dropdown: dropdownStyles,
        item: selectableItemStyles,
      },
    },
    MultiSelect: {
      styles: {
        ...inputStyles,
        dropdown: dropdownStyles,
        item: selectableItemStyles,
        value: {
          color: 'var(--ox-text)',
          border: 'var(--ox-border-width) solid var(--ox-border-soft)',
          borderRadius: 'var(--ox-radius-small)',
          background: 'var(--ox-accent-soft)',
        },
      },
    },
    DatePicker: { styles: dateStyles },
    DateRangePicker: { styles: dateStyles },
    TimeInput: { styles: inputStyles },
    Checkbox: {
      styles: {
        label: {
          color: 'var(--ox-text)',
          fontWeight: 600,
        },
        input: {
          border: 'var(--ox-border-width) solid var(--ox-border-soft)',
          borderRadius: 'var(--ox-radius-small)',
          background: 'var(--ox-surface)',
          '&:checked': {
            background: 'var(--ox-accent)',
            borderColor: 'var(--ox-border)',
            boxShadow: 'var(--ox-glow)',
          },
          '&:checked + .mantine-Checkbox-icon': {
            color: 'var(--ox-on-accent) !important',
            fill: 'var(--ox-on-accent) !important',
            stroke: 'var(--ox-on-accent) !important',
          },
        },
        icon: {
          color: 'var(--ox-on-accent) !important',
          fill: 'var(--ox-on-accent) !important',
          stroke: 'var(--ox-on-accent) !important',
        },
      },
    },
    Slider: {
      styles: {
        track: {
          backgroundColor: 'var(--ox-track)',
        },
        bar: {
          backgroundColor: 'var(--ox-accent)',
          boxShadow: 'var(--ox-glow)',
        },
        thumb: {
          borderColor: 'var(--ox-border)',
          backgroundColor: 'var(--ox-text)',
          boxShadow: 'var(--ox-glow)',
        },
        markLabel: {
          color: 'var(--ox-text-muted)',
        },
      },
    },
    Divider: {
      styles: {
        root: {
          borderColor: 'var(--ox-border-soft)',
        },
      },
    },
  },
};
