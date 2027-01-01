import { Group, Popover, Image, Stack, Text } from '@mantine/core';
import ReactMarkdown from 'react-markdown';
import { ContextMenuProps, Option } from '../../../../typings';
import { fetchNui } from '../../../../utils/fetchNui';
import { isIconUrl } from '../../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import MarkdownComponents from '../../../../config/MarkdownComponents';
import LibIcon from '../../../../components/LibIcon';
import { activeThemeName } from '../../../../theme/presets';
import { useOxReducedMotion } from '../../../../hooks/useOxReducedMotion';
import { Fragment, useId, useState } from 'react';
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
}> = ({ option, controller }) => {
  const button = option[1];
  const buttonKey = option[0];
  const title = button.title || (Number.isNaN(+buttonKey) ? buttonKey : '');
  const metadataId = useId();
  const reducedMotion = useOxReducedMotion();
  const showDetails = !button.disabled && Boolean(button.metadata || button.image);
  const [focused, setFocused] = useState(false);
  const detailsOpen = showDetails && focused;

  return (
    <>
      <Popover
        position="left-start"
        offset={20 + 6 /* row inset inside the menu frame */}
        transitionDuration={reducedMotion ? 0 : 120}
        exitTransitionDuration={0}
        disabled={!showDetails}
        opened={detailsOpen}
        withinPortal
        withRoles={false}
      >
        <Popover.Target>
          <button
            aria-disabled={button.readOnly || undefined}
            aria-describedby={detailsOpen ? metadataId : undefined}
            onMouseMove={(event) => {
              // Keep the highlighted row, its metadata and the Enter target in sync.
              if ((event.movementX || event.movementY) && document.activeElement !== event.currentTarget)
                event.currentTarget.focus({ preventScroll: true });
            }}
            onMouseLeave={(event) => {
              if (!controller && !event.currentTarget.matches(':focus-visible')) event.currentTarget.blur();
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="ox-context-option"
            data-read-only={button.readOnly || undefined}
            onClick={() =>
              !button.disabled && !button.readOnly
                ? button.menu
                  ? openMenu(button.menu)
                  : clickContext(buttonKey)
                : null
            }
            type="button"
            disabled={button.disabled}
          >
            <Group position="apart" w="100%" noWrap spacing={10}>
              {(button?.icon || ['modern', 'dispatch', 'workhorse', 'nexus'].includes(activeThemeName)) && (
                <Stack
                  className="ox-context-option__icon"
                  data-custom-icon-color={button.iconColor ? 'true' : undefined}
                >
                  {!button.icon ? (
                    <span className="ox-option-marker ox-workhorse-stop" aria-hidden="true" />
                  ) : typeof button.icon === 'string' && isIconUrl(button.icon) ? (
                    <img src={button.icon} alt="" />
                  ) : (
                    <LibIcon
                      icon={button.icon as IconProp}
                      fixedWidth
                      size="sm"
                      style={{ color: button.iconColor }}
                      animation={button.iconAnimation}
                    />
                  )}
                </Stack>
              )}
              <Stack className="ox-context-option__body" spacing={3}>
                {(title || button.progress !== undefined) && (
                  <Group className="ox-context-option__line">
                    {title && (
                      <Text className="ox-context-option__title">
                        <ReactMarkdown components={MarkdownComponents}>{title}</ReactMarkdown>
                      </Text>
                    )}
                    {button.progress !== undefined && <MenuPercentage value={button.progress} />}
                  </Group>
                )}
                {button.description && (
                  <Text className="ox-context-option__description">
                    <ReactMarkdown components={MarkdownComponents}>{button.description}</ReactMarkdown>
                  </Text>
                )}
                {button.progress !== undefined && (
                  <MenuProgress
                    label={title || button.description || 'Progress'}
                    value={button.progress}
                    color={button.colorScheme}
                  />
                )}
              </Stack>
              {(button.menu || button.arrow) && button.arrow !== false && (
                <Stack className="ox-context-option__arrow">
                  <LibIcon icon="chevron-right" fixedWidth />
                </Stack>
              )}
            </Group>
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
    </>
  );
};

export default ContextButton;
