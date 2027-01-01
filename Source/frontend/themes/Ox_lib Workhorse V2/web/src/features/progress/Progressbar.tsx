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

// Keep the mounts and the moving collar outside the calibrated stroke.
// At zero the barrel is empty; at 100 the collar meets the right stop.
const HydraulicRam: React.FC<{ percent: number }> = ({ percent }) => (
  <div className="ox-progress-linear__ram" aria-hidden="true">
    <span className="ox-progress-linear__mount" />
    <div className="ox-progress-linear__cylinder">
      <div className="ox-progress-linear__stroke">
        <span className="ox-progress-linear__rod" style={{ transform: `scaleX(${percent / 100})` }} />
        <span className="ox-progress-linear__carriage" style={{ transform: `translateX(${percent}%)` }}>
          <span className="ox-progress-linear__piston" />
        </span>
      </div>
    </div>
    <span className="ox-progress-linear__mount" />
  </div>
);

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
          <div className="ox-progress-linear__header">
            <div>
              {config.brandingEnabled && <BrandMark variant="signature" className="ox-progress-linear__signature" />}
              {label && <span className="ox-progress-linear__label">{label}</span>}
            </div>
            <span className="ox-progress-linear__percent">
              {Math.round(percent)}
              <small>%</small>
            </span>
          </div>
          <HydraulicRam percent={percent} />
        </div>
        {canCancel && <CancelHint owner="bar" binding={cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default Progressbar;
