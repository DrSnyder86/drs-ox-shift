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

// Clockwise sweep with a clear opening below the numerals for the signature.
const START = 138;
const SWEEP = 264;
const RADIUS = 52;
const point = (degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return `${RADIUS * Math.cos(a)} ${RADIUS * Math.sin(a)}`;
};
const ARC_PATH = `M ${point(START)} A ${RADIUS} ${RADIUS} 0 1 1 ${point(START + SWEEP)}`;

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
    // FiveM sends the position without a percent flag. Keep explicit overrides.
    setShowPercent(data.percent ?? (data.position !== 'bottom'));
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
          data-band={percent < 42 ? 'cool' : percent < 68 ? 'warm' : percent < 84 ? 'hot' : 'limit'}
          role="progressbar"
          aria-label={label || 'Progress'}
          aria-valuenow={Math.round(percent)}
        >
          <div className="ox-progress-circle__frame">
            <svg className="ox-progress-circle__svg" viewBox="-64 -64 128 120" aria-hidden="true">
              <path className="ox-progress-circle__track" d={ARC_PATH} />
              <path className="ox-progress-circle__limit" d={ARC_PATH} pathLength="100" strokeDasharray="0 84 16 0" />
              <path
                className="ox-progress-circle__arc"
                d={ARC_PATH}
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - percent}
              />
              {Array.from({ length: 11 }, (_, i) => (
                <path
                  key={i}
                  className="ox-progress-circle__division"
                  d={i % 5 === 0 ? 'M34 0H44' : 'M39 0H44'}
                  transform={`rotate(${START + (SWEEP * i) / 10})`}
                />
              ))}
              <path
                className="ox-progress-circle__needle"
                d="M30 0L58 -4L62 0L58 4Z"
                style={{ transform: `rotate(${START + (SWEEP * percent) / 100}deg)` }}
              />
            </svg>
            <div className="ox-progress-circle__value">
              {showPercent ? (
                <span className="ox-progress-circle__percent">
                  <strong>{Math.round(percent)}</strong>
                  <small>%</small>
                </span>
              ) : config.brandingEnabled && config.brandOpacity > 0 ? (
                <BrandMark variant="ring" className="ox-progress-circle__brand" />
              ) : (
                <svg className="ox-progress-circle__meter-mark" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M6 25V7M16 16V7M26 25V7M6 16H26" />
                  {position === 'bottom' && <path className="ox-progress-circle__fourth-gear" d="M16 16V25" />}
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
