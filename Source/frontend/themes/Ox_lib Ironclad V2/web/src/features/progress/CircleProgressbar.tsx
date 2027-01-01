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
    playThemeSound('progressComplete');
  }, [clearProgressTimers]);

  // AnimatePresence holds the last rendered children while fading out.
  // Commit the completed dial first; cancellation never fills the remaining arc.
  React.useEffect(() => {
    if (percent === 100 && !activeRef.current) setVisible(false);
  }, [percent]);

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
      const elapsed = performance.now() - start;
      if (elapsed < safeDuration) setPercent((elapsed / safeDuration) * 100);
    }, 50);
    finishTimerRef.current = window.setTimeout(finishProgress, safeDuration);
  });

  React.useEffect(() => () => clearProgressTimers(), [clearProgressTimers]);

  const completeNuiProgress = () => {
    if (!callbackPendingRef.current) return;
    callbackPendingRef.current = false;
    void fetchNui('progressComplete');
  };

  const showSignature = showPercent && config.brandingEnabled;
  const angle = percent * 3.6;

  return (
    <div className={`ox-progress-circle-stage ox-progress-circle-stage--${position}`}>
      <ScaleFade visible={visible} fadeOnly onExitComplete={completeNuiProgress}>
        <div
          className="ox-progress-circle"
          role="progressbar"
          aria-label={label || 'Progress'}
          aria-valuenow={Math.round(percent)}
        >
          <div className="ox-progress-circle__frame">
            <svg className="ox-progress-circle__svg" viewBox="-64 -64 128 128" aria-hidden="true">
              <circle className="ox-progress-circle__track" r="55" />
              <circle
                className="ox-progress-circle__arc"
                r="55"
                transform="rotate(-90)"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - percent}
              />
              <path className="ox-progress-circle__scope" d="M0 -48V-37 M0 48V37 M-48 0H-37 M48 0H37" />
              <g className="ox-progress-circle__sweep" style={{ transform: `rotate(${angle}deg)` }}>
                <path d="M0 -49 A49 49 0 0 0 -42.44 -24.5 L-30.31 -17.5 A35 35 0 0 1 0 -35Z" />
                <path d="M0 -49 A49 49 0 0 0 -24.5 -42.44 L-17.5 -30.31 A35 35 0 0 1 0 -35Z" />
                <path d="M0 -49 A49 49 0 0 0 -12.68 -47.33 L-9.06 -33.81 A35 35 0 0 1 0 -35Z" />
                <path className="ox-progress-circle__beam" d="M0 -34V-60" />
              </g>
            </svg>
            <div className="ox-progress-circle__value">
              {showSignature && <BrandMark variant="compact" className="ox-progress-circle__signature" />}
              {showPercent ? (
                <span className="ox-progress-circle__percent">
                  <strong>{Math.round(percent)}</strong>
                  <small>%</small>
                </span>
              ) : config.brandingEnabled && config.brandOpacity > 0 ? (
                <BrandMark variant="ring" className="ox-progress-circle__brand" />
              ) : (
                <svg className="ox-progress-circle__meter-mark" viewBox="0 0 32 32" aria-hidden="true">
                  <circle cx="16" cy="16" r="10" />
                  <path d="M16 1v10 M16 21v10 M1 16h10 M21 16h10" />
                </svg>
              )}
            </div>
          </div>
          {label && <div className="ox-progress-circle__label">{label}</div>}
        </div>
        {canCancel && <CancelHint owner="circle" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default CircleProgressbar;
