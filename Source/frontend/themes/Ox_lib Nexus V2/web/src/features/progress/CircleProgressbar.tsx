import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import ScaleFade from '../../transitions/ScaleFade';
import type { CircleProgressbarProps } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';
import './progress.css';

// Set the seam at the horizon. One revolution is one complete task.
const Sunset: React.FC<{ percent: number }> = ({ percent }) => (
  <svg className="ox-progress-circle__svg" viewBox="0 0 180 180" aria-hidden="true">
    <defs>
      <linearGradient id="nx-orbit" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="var(--nx-pink)" />
        <stop offset=".46" stopColor="var(--nx-peach)" />
        <stop offset=".82" stopColor="var(--nx-aqua)" />
      </linearGradient>
    </defs>
    <g transform="translate(90 90)">
      <circle r="77" fill="var(--nx-night)" />
      <g className="ox-progress-circle__sun" transform="translate(0 -14) scale(.84)">
        <path fill="var(--nx-peach)" d="M-45 -25A48 48 0 0 1 45 -25Z" />
        <path fill="var(--nx-pink)" d="M-46 -22H46L47 -16H-47Z M-48 -12H48V-8H-48Z M-48 -3H48V0H-48Z" />
      </g>
      <path className="ox-progress-circle__horizon" d="M-48 -9H48M-23 48H23M-13 55H13" />
      <circle className="ox-progress-circle__track" r="77" />
      <circle
        className="ox-progress-circle__arc"
        r="77"
        stroke="url(#nx-orbit)"
        pathLength="100"
        strokeDasharray="100"
        strokeDashoffset={100 - percent}
      />
    </g>
    <circle
      className="ox-progress-circle__spark"
      r="7"
      cx="167"
      cy="90"
      style={{ transform: `rotate(${percent * 3.6}deg)` }}
    />
  </svg>
);

const CircleProgressbar: React.FC = () => {
  const { config } = useConfig();
  const [visible, setVisible] = React.useState(false);
  const [position, setPosition] = React.useState<'middle' | 'bottom'>('middle');
  const [percent, setPercent] = React.useState(0);
  const [label, setLabel] = React.useState('');
  const [showPercent, setShowPercent] = React.useState(true);
  const [canCancel, setCanCancel] = React.useState(false);
  const [cancelKey, setCancelKey] = React.useState<string>();
  useController('circle', visible, ({ action }) => {
    // FiveM validates cancellation in Lua. Only the browser fixture emulates that decision here.
    if ((import.meta.env.DEV || import.meta.env.MODE === 'preview') && !(window as any).invokeNative &&
        canCancel && action === 'back') {
      window.dispatchEvent(new MessageEvent('message', { data: { action: 'progressCancel' } }));
    }
  });
  const percentTimerRef = React.useRef<number | null>(null);
  const finishTimerRef = React.useRef<number | null>(null);
  const activeRef = React.useRef(false);
  const callbackPendingRef = React.useRef(false);

  const clearProgressTimers = React.useCallback(() => {
    if (percentTimerRef.current !== null) {
      window.clearInterval(percentTimerRef.current);
      percentTimerRef.current = null;
    }
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  }, []);

  const finishProgress = React.useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearProgressTimers();
    setPercent(100);
    setVisible(false);
    playThemeSound('progressComplete');
  }, [clearProgressTimers]);

  useNuiEvent('progressCancel', () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearProgressTimers();
    setVisible(false);
  });

  useNuiEvent<CircleProgressbarProps>('circleProgress', (data) => {
    if (activeRef.current) return;

    clearProgressTimers();
    const safeDuration = Math.max(0, Number(data.duration) || 0);
    const start = performance.now();

    activeRef.current = true;
    callbackPendingRef.current = true;
    setPosition(data.position || 'middle');
    setLabel(data.label || '');
    setShowPercent(data.percent !== false);
    setPercent(0);
    setCanCancel(data.canCancel === true);
    setCancelKey(data.cancelKey);
    setVisible(true);

    percentTimerRef.current = window.setInterval(() => {
      setPercent(Math.min(((performance.now() - start) / Math.max(1, safeDuration)) * 100, 100));
    }, 50);
    finishTimerRef.current = window.setTimeout(finishProgress, safeDuration);
  });

  React.useEffect(() => () => clearProgressTimers(), [clearProgressTimers]);

  const completeNuiProgress = () => {
    if (!callbackPendingRef.current) return;
    callbackPendingRef.current = false;
    void fetchNui('progressComplete');
  };

  return (
    <div className={`ox-progress-circle-stage ox-progress-circle-stage--${position}`}>
      <ScaleFade visible={visible} onExitComplete={completeNuiProgress}>
        <div
          className="ox-progress-circle"
          role="progressbar"
          aria-label={label || 'Progress'}
          aria-valuenow={Math.round(percent)}
        >
          <div className="ox-progress-circle__frame">
            <Sunset percent={percent} />
            <div className="ox-progress-circle__value">
              {showPercent ? (
                <span className="ox-progress-circle__percent">
                  <strong>{Math.round(percent)}</strong>
                  <small>%</small>
                </span>
              ) : config.brandingEnabled && config.brandOpacity > 0 ? (
                <BrandMark variant="ring" className="ox-progress-circle__brand" />
              ) : (
                <svg className="ox-progress-circle__meter-mark" viewBox="0 0 46 24" aria-hidden="true">
                  <path d="M2 12h9l5-8 7 16 6-12 4 4h11" />
                </svg>
              )}
            </div>
          </div>
          {(label || (showPercent && config.brandingEnabled)) && (
            <div className="ox-progress-circle__caption">
              {showPercent && config.brandingEnabled && (
                <BrandMark variant="signature" showText={position === 'middle'} className="ox-progress-circle__signature" />
              )}
              {label && <div className="ox-progress-circle__label">{label}</div>}
            </div>
          )}
        </div>
        {canCancel && <CancelHint owner="circle" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default CircleProgressbar;
