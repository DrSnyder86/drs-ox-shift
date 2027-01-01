import { useNuiEvent } from '../../hooks/useNuiEvent';
import { toast, resolveValue, useToaster } from 'react-hot-toast';
import './notifications.css';
import ReactMarkdown from 'react-markdown';
import { Box, Group, keyframes, Stack } from '@mantine/core';
import React from 'react';
import tinycolor from 'tinycolor2';
import type { NotificationProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { activeThemePreset } from '../../theme/presets';
import { playThemeSound } from '../../utils/themeAudio';
import { useOxReducedMotion } from '../../hooks/useOxReducedMotion';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';

const notificationTones: Record<string, string> = {
  success: 'var(--ox-success)',
  error: 'var(--ox-error)',
  warning: 'var(--ox-warning)',
  inform: 'var(--drs-secondary)',
};

const createAnimation = (from: string, to: string, visible: boolean, reducedMotion: boolean) =>
  keyframes({
    from: {
      opacity: visible ? 0 : 1,
      transform: reducedMotion
        ? 'none'
        : `translate${from} scale(${visible ? activeThemePreset.motion.initialScale : 1})`,
    },
    to: {
      opacity: visible ? 1 : 0,
      transform: reducedMotion ? 'none' : `translate${to} scale(${visible ? 1 : activeThemePreset.motion.exitScale})`,
    },
  });

const getAnimation = (visible: boolean, position: string, reducedMotion: boolean) => {
  const { motion } = activeThemePreset;
  const animationOptions = reducedMotion
    ? '0.01s linear forwards'
    : visible
    ? `${motion.notificationEnter}s var(--ox-ease-enter) forwards`
    : `${motion.notificationExit}s var(--ox-ease-exit) forwards`;
  let animation: { from: string; to: string };

  if (visible) {
    animation = position.includes('right') || position.includes('left')
      ? { from: `X(${position.includes('right') ? '' : '-'}${motion.notificationOffset}px)`, to: 'X(0px)' }
      : position.includes('bottom')
      ? { from: `Y(${motion.notificationOffset}px)`, to: 'Y(0px)' }
      : { from: `Y(-${motion.notificationOffset}px)`, to: 'Y(0px)' };
  } else {
    if (position.includes('right')) {
      animation = { from: 'X(0px)', to: 'X(100%)' };
    } else if (position.includes('left')) {
      animation = { from: 'X(0px)', to: 'X(-100%)' };
    } else if (position === 'top-center') {
      animation = { from: 'Y(0px)', to: 'Y(-100%)' };
    } else if (position === 'bottom-center') {
      animation = { from: 'Y(0px)', to: 'Y(100%)' };
    } else {
      animation = { from: 'X(0px)', to: 'X(100%)' };
    }
  }

  return `${createAnimation(animation.from, animation.to, visible, reducedMotion)} ${animationOptions}`;
};

// The default toaster measures transformed pixel heights and applies the UI scale a second
// time to every offset. Let the browser lay each stack out in the same local space as its icons.
const NotificationStacks: React.FC = () => {
  const { toasts, handlers } = useToaster();
  const positions = new Set(toasts.map((t) => t.position || 'top-right'));
  return (
    <div className="ox-toast-stage" onMouseEnter={handlers.startPause} onMouseLeave={handlers.endPause}>
      {Array.from(positions, (position) => (
        <div key={position} className="ox-toast-stack" data-position={position}>
          {toasts
            .filter((t) => (t.position || 'top-right') === position)
            .map((t) => (
              <div key={t.id} {...t.ariaProps} className="ox-toast-item" data-visible={t.visible}>
                {resolveValue(t.message, t)}
              </div>
            ))}
        </div>
      ))}
    </div>
  );
};

const Notifications: React.FC = () => {
  const { config } = useConfig();
  const soundExpiryByToastId = React.useRef(new Map<string, number>());
  const reducedMotion = useOxReducedMotion();

  useNuiEvent<NotificationProps>('notify', (data) => {
    if (!data.title && !data.description) return;

    const toastId = data.id?.toString();
    const duration = data.duration || 3000;

    let iconColor: string;
    let position = data.position || 'top-right';
    const tone = notificationTones[data.type || 'inform'] || notificationTones.inform;

    const hasNativeSound = Boolean((data as NotificationProps & { _hasNativeSound?: boolean })._hasNativeSound);
    let shouldPlaySound = !hasNativeSound;

    if (toastId) {
      const now = performance.now();
      const previousExpiry = soundExpiryByToastId.current.get(toastId) || 0;
      shouldPlaySound = shouldPlaySound && previousExpiry <= now;
      soundExpiryByToastId.current.set(toastId, now + duration);

      if (soundExpiryByToastId.current.size > 64) {
        soundExpiryByToastId.current.forEach((expiry, id) => {
          if (expiry <= now) soundExpiryByToastId.current.delete(id);
        });
      }
    }

    if (shouldPlaySound) {
      if (data.type === 'success') playThemeSound('success');
      else if (data.type === 'warning') playThemeSound('warning');
      else if (data.type === 'error') playThemeSound('error');
      else playThemeSound('notify');
    }

    const showDuration = data.showDuration ?? true;
    const style = data.style as React.CSSProperties | undefined;

    // Backwards compat with old notifications
    switch (position) {
      case 'top':
        position = 'top-center';
        break;
      case 'bottom':
        position = 'bottom-center';
        break;
    }

    if (!data.icon) {
      switch (data.type) {
        case 'error':
          data.icon = 'xmark';
          break;
        case 'success':
          data.icon = 'check';
          break;
        case 'warning':
          data.icon = 'triangle-exclamation';
          break;
        default:
          data.icon = 'circle-info';
          break;
      }
    }

    if (!data.iconColor) {
      iconColor = tone;
    } else {
      iconColor = tinycolor(data.iconColor).toRgbString();
    }

    toast.custom(
      (t) => (
        <Box
          data-type={data.type || 'inform'}
          data-custom-surface={Boolean(style?.background || style?.backgroundColor) || undefined}
          sx={{ animation: getAnimation(t.visible, position, reducedMotion) }}
          style={style}
          className="ox-notification"
        >
          <Group noWrap spacing={10} className="ox-notification__content">
            {data.icon && (
              <Box
                component="span"
                className="ox-notification__icon"
                data-timed={showDuration || undefined}
                style={{ alignSelf: data.alignIcon === 'top' ? 'flex-start' : 'center' }}
              >
                {showDuration && (
                  <svg
                    className="ox-notification__timer"
                    width="100%"
                    height="100%"
                    viewBox="0 0 46 46"
                    fill="none"
                    strokeWidth="3"
                    aria-hidden="true"
                  >
                    <path d="M23 3 H40 Q43 3 43 6 V40 Q43 43 40 43 H6 Q3 43 3 40 V6 Q3 3 6 3 Z" stroke="var(--wh-rim)" />
                    <path
                      key={t.createdAt}
                      className="ox-notification__remaining"
                      d="M23 3 H40 Q43 3 43 6 V40 Q43 43 40 43 H6 Q3 43 3 40 V6 Q3 3 6 3 Z"
                      stroke={iconColor}
                      pathLength={100}
                      strokeDasharray={100}
                      strokeLinecap="butt"
                      style={{
                        animationDuration: `${duration}ms`,
                        animationTimingFunction: reducedMotion ? `steps(${Math.ceil(duration / 500)})` : 'linear',
                      }}
                    />
                  </svg>
                )}
                <LibIcon
                  icon={data.icon}
                  fixedWidth
                  color={iconColor}
                  animation={reducedMotion ? undefined : data.iconAnimation}
                />
              </Box>
            )}
            <Stack className="ox-notification__copy" spacing={2}>
              {data.title && <div className="ox-notification__title">{data.title}</div>}
              {data.description && (
                <ReactMarkdown
                  components={MarkdownComponents}
                  className="ox-notification__description description"
                >
                  {data.description}
                </ReactMarkdown>
              )}
            </Stack>
            {config.brandingEnabled && config.brandOpacity > 0 && <BrandMark variant="watermark" />}
          </Group>
        </Box>
      ),
      {
        id: toastId,
        duration,
        removeDelay: reducedMotion ? 10 : Math.ceil(activeThemePreset.motion.notificationExit * 1000),
        position: position,
      }
    );
  });

  return <NotificationStacks />;
};

export default Notifications;
