import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import ScaleFade from '../../transitions/ScaleFade';
import type { CircleProgressbarProps } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import LibIcon from '../../components/LibIcon';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';
import './progress.css';

// The calibrated marks, high range and hand share the same 244° sweep.
const START = 148;
const SWEEP = 244;
const angleAt = (percent: number) => START + (SWEEP * percent) / 100;
const point = (percent: number, radius: number) => {
  const angle = (angleAt(percent) * Math.PI) / 180;
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
};
const ARC_PATH = `M ${point(0, 80)} A 80 80 0 1 1 ${point(100, 80)}`;
const HOT_PATH = `M ${point(80, 80)} A 80 80 0 0 1 ${point(100, 80)}`;
// Five-percent intervals stay distinct on the compact face.
const ticks = Array.from({ length: 21 }, (_, i) => ({
  angle: angleAt(i * 5),
  percent: i * 5,
  major: i % 5 === 0,
}));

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
            <svg className="ox-progress-circle__svg" viewBox="-96 -96 192 192" aria-hidden="true">
              <defs>
                <linearGradient id="wh-sweep" x2="1" y2="0">
                  <stop stopColor="var(--wh-signal)" />
                  <stop offset="0.7" stopColor="var(--wh-yellow)" />
                  <stop offset="1" stopColor="var(--wh-hot)" />
                </linearGradient>
              </defs>
              <path className="ox-progress-circle__track" d={ARC_PATH} />
              <path className="ox-progress-circle__limit" d={HOT_PATH} />
              <path
                className="ox-progress-circle__arc"
                stroke="url(#wh-sweep)"
                d={ARC_PATH}
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - percent}
              />
              {ticks.map((tick) => (
                <line
                  key={tick.percent}
                  className="ox-progress-circle__tick"
                  data-lit={percent >= tick.percent}
                  data-hot={tick.percent >= 80 || undefined}
                  transform={`rotate(${tick.angle})`}
                  x1={tick.major ? 58 : 66}
                  x2="73"
                  strokeWidth={tick.major ? 5 : 3}
                />
              ))}
              <path
                className="ox-progress-circle__needle"
                d="M-8 -4 H5 L77 -1 V1 L5 4 H-8 Z"
                style={{ transform: `rotate(${angleAt(percent)}deg)` }}
              />
              <circle className="ox-progress-circle__hub" r="11" />
              <circle className="ox-progress-circle__pin" r="5" />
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
                <LibIcon icon="gears" className="ox-progress-circle__meter-mark" aria-hidden="true" />
              )}
            </div>
          </div>
          {(label || (showPercent && config.brandingEnabled)) && (
            <div className="ox-progress-circle__caption">
              {showPercent && config.brandingEnabled && (
                <BrandMark variant="compact" showText={position === 'middle' && Boolean(label)} className="ox-progress-circle__signature" />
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
