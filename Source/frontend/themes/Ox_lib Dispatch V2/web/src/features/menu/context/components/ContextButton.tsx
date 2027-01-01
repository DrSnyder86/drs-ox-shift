import { Group, Popover, Image, Text } from '@mantine/core';
import ReactMarkdown from 'react-markdown';
import { ContextMenuProps, Option } from '../../../../typings';
import { fetchNui } from '../../../../utils/fetchNui';
import { isIconUrl } from '../../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import MarkdownComponents from '../../../../config/MarkdownComponents';
import LibIcon from '../../../../components/LibIcon';
import { Fragment, useId } from 'react';
import { MenuPercentage, MenuProgress } from './MenuProgress';

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>('openContext', { id: id, back: false });
};

const clickContext = (id: string) => {
  fetchNui('clickContext', id);
};

const ContextButton: React.FC<{
  option: [string, Option];
  controller: boolean;
  active: boolean;
  onActive: (key: string | null) => void;
}> = ({ option: [key, button], active, controller, onActive }) => {
  const title = button.title || (Number.isNaN(+key) ? key : '');
  const metadataId = useId();
  const showDetails = active && !button.disabled && Boolean(button.image || Object.keys(button.metadata || {}).length);

  return (
    <Popover
      position="left-start"
      offset={20 + 1 /* row inset inside the menu frame */}
      opened={showDetails}
      withinPortal
      withRoles={false}
      transitionDuration={0}
    >
      <Popover.Target>
        <button
          type="button"
          aria-disabled={button.readOnly || undefined}
          aria-describedby={showDetails ? metadataId : undefined}
          onMouseMove={(event) => {
            // Keep the highlighted row, its metadata and the Enter target in sync.
            if ((event.movementX || event.movementY) && document.activeElement !== event.currentTarget)
              event.currentTarget.focus({ preventScroll: true });
          }}
          onMouseLeave={(event) => {
            if (!controller && !event.currentTarget.matches(':focus-visible')) event.currentTarget.blur();
          }}
          onFocus={() => onActive(key)}
          onBlur={() => active && onActive(null)}
          className="ox-context-option"
          data-active={active || undefined}
          data-read-only={button.readOnly || undefined}
          onClick={() => {
            if (button.disabled || button.readOnly) return;
            if (button.menu) openMenu(button.menu);
            else clickContext(key);
          }}
          disabled={button.disabled}
        >
          <span className="ox-context-option__icon" style={{ color: button.iconColor }} aria-hidden="true">
            {!button.icon ? (
              <span className="ox-menu-waypoint" />
            ) : typeof button.icon === 'string' && isIconUrl(button.icon) ? (
              <img src={button.icon} alt="" />
            ) : (
              <LibIcon icon={button.icon as IconProp} fixedWidth animation={button.iconAnimation} />
            )}
          </span>
          <div className="ox-context-option__body">
            {(title || button.progress !== undefined) && (
              <div className="ox-context-option__line">
                {title && (
                  <div className="ox-context-option__title">
                    <ReactMarkdown components={MarkdownComponents}>{title}</ReactMarkdown>
                  </div>
                )}
                {button.progress !== undefined && <MenuPercentage value={button.progress} />}
              </div>
            )}
            {button.description && (
              <div className="ox-context-option__description">
                <ReactMarkdown components={MarkdownComponents}>{button.description}</ReactMarkdown>
              </div>
            )}
            {button.progress !== undefined && (
              <MenuProgress
                label={title || button.description || 'Progress'}
                value={button.progress}
                color={button.colorScheme}
              />
            )}
          </div>
          {(button.menu || button.arrow) && button.arrow !== false && (
            <LibIcon icon="chevron-right" className="ox-context-option__arrow" />
          )}
        </button>
      </Popover.Target>
      <Popover.Dropdown className="ox-context-metadata">
        <div id={metadataId}>
          {button.image && <Image src={button.image} alt="" />}
          {Array.isArray(button.metadata) ? (
            button.metadata.map(
              (
                metadata: string | { label: string; value?: any; progress?: number; colorScheme?: string },
                index: number
              ) => (
                <Fragment key={`context-metadata-${index}`}>
                  <Group spacing={8} noWrap>
                    <Text>
                      {typeof metadata === 'string'
                        ? metadata
                        : metadata.value == null || metadata.value === `${metadata.progress}%`
                        ? metadata.label
                        : `${metadata.label}: ${metadata.value}`}
                    </Text>
                    {typeof metadata === 'object' && metadata.progress !== undefined && (
                      <MenuPercentage value={metadata.progress} />
                    )}
                  </Group>

                  {typeof metadata === 'object' && metadata.progress !== undefined && (
                    <MenuProgress
                      label={metadata.label}
                      value={metadata.progress}
                      color={metadata.colorScheme || button.colorScheme}
                    />
                  )}
                </Fragment>
              )
            )
          ) : (
            <>
              {typeof button.metadata === 'object' &&
                Object.entries(button.metadata).map((metadata: { [key: string]: any }, index) => (
                  <Text key={`context-metadata-${index}`}>
                    {metadata[0]}: {metadata[1]}
                  </Text>
                ))}
            </>
          )}
        </div>
      </Popover.Dropdown>
    </Popover>
  );
};

export default ContextButton;
