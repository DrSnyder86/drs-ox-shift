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
            <svg className="ox-progress-circle__svg" viewBox="-45 -45 90 90" aria-hidden="true">
              <circle className="ox-progress-circle__track" r="33.5" />
              <circle
                className="ox-progress-circle__arc"
                r="33.5"
                transform="rotate(-90)"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - percent}
              />
            </svg>
            <div className="ox-progress-circle__value">
              {showPercent ? (
                <span className="ox-progress-circle__percent">{Math.round(percent)}%</span>
              ) : config.brandingEnabled && config.brandOpacity > 0 ? (
                <BrandMark variant="ring" className="ox-progress-circle__brand" />
              ) : (
                <svg className="ox-progress-circle__meter-mark" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M4 15v2 M10 10v12 M16 5v22 M22 10v12 M28 15v2" />
                </svg>
              )}
            </div>
            {showPercent && config.brandingEnabled && (
              <BrandMark variant="compact" showText={false} className="ox-progress-circle__signature" />
            )}
          </div>
          {label && <div className="ox-progress-circle__label">{label}</div>}
        </div>
        {canCancel && <CancelHint owner="circle" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default CircleProgressbar;
