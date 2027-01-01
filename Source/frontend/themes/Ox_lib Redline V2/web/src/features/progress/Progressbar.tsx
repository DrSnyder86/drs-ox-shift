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

// Clip the track and fill together so the gauge rises without stretching its profile.
const RisingGauge: React.FC<{ percent: number }> = ({ percent }) => {
  const clip = React.useId();
  return (
    <svg className="ox-progress-linear__track" viewBox="0 0 408 30" preserveAspectRatio="none" aria-hidden="true">
      <g transform="translate(14 0) skewX(-20)">
        <clipPath id={clip}>
          <path d="M0 17Q220 16 390 4V26H0Z" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <rect className="ox-progress-linear__idle" width="390" height="30" />
          <rect
            className="ox-progress-linear__fill"
            width="390"
            height="30"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </g>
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
          data-band={percent < 42 ? 'cool' : percent < 68 ? 'warm' : percent < 84 ? 'hot' : 'limit'}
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
          <RisingGauge percent={percent} />
        </div>
        {canCancel && <CancelHint owner="bar" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default Progressbar;
