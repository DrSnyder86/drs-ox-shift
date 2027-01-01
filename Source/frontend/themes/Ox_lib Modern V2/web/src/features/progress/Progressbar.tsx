import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import ScaleFade from '../../transitions/ScaleFade';
import type { ProgressbarProps } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';
import './progress.css';

// Each bar represents one slice of the job. The crest follows the actual fill.
const SLICE_COUNT = 36;
const PulseRail: React.FC<{ percent: number }> = ({ percent }) => {
  const head = (percent / 100) * SLICE_COUNT;
  return (
    <svg className="ox-progress-linear__track" viewBox="0 0 366 32" preserveAspectRatio="none" aria-hidden="true">
      <g transform="translate(6 0) skewX(-10)">
        {Array.from({ length: SLICE_COUNT }, (_, i) => {
          const distance = head - i - 0.5;
          const crest = Math.max(0, 1 - Math.abs(distance) / 4);
          const height = 8 + 18 * crest * crest;
          return (
            <rect
              key={i}
              className="ox-progress-linear__slice"
              data-state={distance >= 0 ? (distance < 1 ? 'head' : 'filled') : 'empty'}
              x={i * 10 + 1}
              y="0"
              width="7"
              height="26"
              rx="2"
              style={{ transform: `scaleY(${height / 26})` }}
            />
          );
        })}
      </g>
    </svg>
  );
};

const Progressbar: React.FC = () => {
  const { config } = useConfig();
  const [visible, setVisible] = React.useState(false);
  const [label, setLabel] = React.useState('');
  const [percent, setPercent] = React.useState(0);
  const [canCancel, setCanCancel] = React.useState(false);
  const [cancelKey, setCancelKey] = React.useState<string>();
  useController('bar', visible, ({ action }) => {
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

  useNuiEvent<ProgressbarProps>('progress', (data) => {
    clearProgressTimers();
    const safeDuration = Math.max(0, Number(data.duration) || 0);
    const start = performance.now();

    activeRef.current = true;
    callbackPendingRef.current = true;
    setLabel(data.label || '');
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
    <div className="ox-progress-linear-stage">
      <ScaleFade visible={visible} onExitComplete={completeNuiProgress}>
        <div
          className="ox-progress-linear"
          role="progressbar"
          aria-label={label || 'Progress'}
          aria-valuenow={Math.round(percent)}
        >
          {config.brandingEnabled && <BrandMark variant="signature" className="ox-progress-linear__signature" />}
          <div className="ox-progress-linear__header">
            <span className="ox-progress-linear__label">{label}</span>
            <span className="ox-progress-linear__percent">
              {Math.round(percent)}
              <small>%</small>
            </span>
          </div>
          <PulseRail percent={percent} />
        </div>
        {canCancel && <CancelHint owner="bar" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default Progressbar;
