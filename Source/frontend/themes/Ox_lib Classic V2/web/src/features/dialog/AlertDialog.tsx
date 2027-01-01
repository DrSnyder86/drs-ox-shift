import { useController, useControlHints } from '../../hooks/useController';
import { PadKey } from '../../components/PadHints';
import { DialogKeyHints } from './DialogKeyHints';
import { Button, Group, Modal, Stack } from '@mantine/core';
import { useLayoutEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import { useLocales } from '../../providers/LocaleProvider';
import remarkGfm from 'remark-gfm';
import type { AlertProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import { activeThemePreset } from '../../theme/presets';
import { useOxReducedMotion } from '../../hooks/useOxReducedMotion';
import BrandedHeading from '../../components/BrandedHeading';
import './Dialogs.css';
import './AlertDialog.css';

const AlertDialog: React.FC = () => {
  const { locale } = useLocales();
  const hints = useControlHints(true);
  const [opened, setOpened] = useState(false);
  const reducedMotion = useOxReducedMotion();
  const [dialogData, setDialogData] = useState<AlertProps>({
    header: '',
    content: '',
  });

  const closeAlert = (button: 'confirm' | 'cancel') => {
    setOpened(false);
    fetchNui('closeAlert', button);
  };

  const { usingPad } = useController('alert', opened, ({ action }) => {
    if (action === 'select') closeAlert('confirm');
    else if (action === 'back' && dialogData.cancel) closeAlert('cancel');
  });

  // Select always confirms, even if keyboard focus was on Cancel.
  const confirmRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (usingPad && opened) confirmRef.current?.focus({ preventScroll: true });
  }, [usingPad, opened]);

  useNuiEvent('sendAlert', (data: AlertProps) => {
    setDialogData(data);
    setOpened(true);
  });

  useNuiEvent('closeAlertDialog', () => {
    setOpened(false);
  });

  return (
    <>
      <Modal
        className="ox-alert-dialog"
        data-controller={usingPad || undefined}
        classNames={{
          modal: 'ox-alert-dialog__panel',
          header: 'ox-alert-dialog__header',
          title: 'ox-alert-dialog__title',
          body: 'ox-alert-dialog__body',
        }}
        data-ox-overflow={dialogData.overflow ? 'inside' : 'outside'}
        opened={opened}
        trapFocus={!((import.meta.env.DEV || import.meta.env.MODE === 'preview') && usingPad && document.querySelector('.ox-pad-test'))}
        centered={dialogData.centered}
        size={dialogData.size || 'md'}
        overflow={dialogData.overflow ? 'inside' : 'outside'}
        closeOnClickOutside={false}
        onClose={() => closeAlert('cancel')}
        withCloseButton={false}
        overlayOpacity={0.5}
        transition={reducedMotion ? 'fade' : activeThemePreset.motion.modalTransition}
        transitionDuration={reducedMotion ? 0 : Math.round(activeThemePreset.motion.enterDuration * 1000)}
        exitTransitionDuration={reducedMotion ? 0 : Math.round(activeThemePreset.motion.exitDuration * 1000)}
        transitionTimingFunction="var(--ox-ease-standard)"
        title={
          <BrandedHeading>
            <div className="ox-alert-dialog__heading" role="heading" aria-level={1}>
              <ReactMarkdown components={MarkdownComponents}>{dialogData.header}</ReactMarkdown>
            </div>
          </BrandedHeading>
        }
      >
        <div className="ox-alert-dialog__prompt">
          <svg className="ox-alert-dialog__glyph" aria-hidden="true" viewBox="0 0 20 20" shapeRendering="crispEdges">
            {/* Stepped terminal bubble: a question for choices, an exclamation for notices. */}
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M2 0H18V2H20V14H18V16H10V18H8V20H4V16H2V14H0V2H2Z
                 M3 2V3H2V13H3V14H6V18H7V16H9V14H17V13H18V3H17V2Z"
            />
            <path
              fill="currentColor"
              d={dialogData.cancel
                ? 'M7 4H13V5H14V8H12V9H11V10H9V8H10V7H12V6H8V7H6V5H7ZM9 11H11V13H9Z'
                : 'M9 4H11V10H9ZM9 11H11V13H9Z'}
            />
          </svg>
          <Stack className="ox-alert-dialog__content">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                ...MarkdownComponents,
                img: ({ ...props }) => <img style={{ maxWidth: '100%', maxHeight: '100%' }} {...props} />,
              }}
            >
              {dialogData.content}
            </ReactMarkdown>
          </Stack>
        </div>
        <Group className="ox-alert-dialog__actions" position="center" spacing={16}>
          {dialogData.cancel && (
            <Button variant="subtle" onClick={() => closeAlert('cancel')}>
              {dialogData.labels?.cancel || locale.ui.cancel}
            </Button>
          )}
          <Button
            ref={confirmRef}
            data-autofocus={usingPad || undefined}
            data-pad-current={usingPad || undefined}
            onClick={() => closeAlert('confirm')}
          >
            {dialogData.labels?.confirm || locale.ui.confirm}
          </Button>
        </Group>
        {hints === 'keyboard' && <DialogKeyHints scrollSelector=".ox-alert-dialog__content" action="select" canCancel={!!dialogData.cancel} />}
        {hints === 'controller' && (
          <div className="ox-pad-hints ox-dialog-hints">
            {dialogData.cancel && <span><PadKey name="back" /><span>{locale.ui.cancel || 'Cancel'}</span></span>}
            <span><PadKey name="select" /><span>{locale.ui.confirm || 'Confirm'}</span></span>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AlertDialog;
