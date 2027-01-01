import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import ScaleFade from '../../transitions/ScaleFade';
import BrandMark from '../../components/BrandMark';
import { useProgress } from './useProgress';
import './progress.css';

// One fixed waveform, with the reveal edge and playhead on the same clock.
const peaks = [
  2, 4, 3, 7, 12, 8, 16, 11, 19, 9, 6, 12, 4, 2, 3, 1, 2, 5,
  7, 15, 10, 21, 16, 13, 9, 15, 5, 7, 2, 3, 2, 6, 10, 8, 14, 5,
  10, 4, 2, 1, 4, 8, 5, 12, 17, 8, 18, 12, 6, 3, 7, 4, 1, 2,
  4, 10, 12, 7, 15, 19, 14, 10, 16, 5, 8, 4, 2, 6, 8, 4, 3, 1,
];
const waveform = peaks.map((height, i) => `M${i * 5 + 2.5} ${-height}V${height}`).join('');

const Progressbar: React.FC = () => {
  const { job, value, visible, complete } = useProgress('progress');
  const canCancel = job?.canCancel === true;
  useController('bar', visible, ({ action }) => {
    // FiveM validates cancellation in Lua. Only the browser fixture emulates that decision here.
    if ((import.meta.env.DEV || import.meta.env.MODE === 'preview') && !(window as any).invokeNative &&
        canCancel && action === 'back') {
      window.dispatchEvent(new MessageEvent('message', { data: { action: 'progressCancel' } }));
    }
  });
  const percent = Math.round(value);
  const reveal = React.useId();

  return (
    <div className="ox-progress-linear-stage">
      <ScaleFade visible={visible} fadeOnly onExitComplete={complete}>
        <div
          className="ox-progress-linear"
          role="progressbar"
          aria-label={job?.label || 'Progress'}
          aria-valuenow={percent}
        >
          <div className="ox-progress-linear__header">
            <div>
              <BrandMark variant="signature" className="ox-progress-linear__signature" />
              <div className="ox-progress-linear__label">{job?.label}</div>
            </div>
            <span className="ox-progress-linear__percent">
              {percent}<small>%</small>
            </span>
          </div>
          <svg className="ox-progress-linear__track" viewBox="0 -26 360 52" aria-hidden="true">
            <defs>
              <clipPath id={reveal}>
                <rect
                  className="ox-progress-linear__fill"
                  y="-26"
                  width="360"
                  height="52"
                  style={{ transform: `translateX(${value - 100}%)` }}
                />
              </clipPath>
            </defs>
            <path d={waveform} />
            <path d={waveform} stroke="var(--ox-accent)" clipPath={`url(#${reveal})`} />
            <path
              className="ox-progress-linear__head"
              d="M0 -24V24"
              style={{ transform: `translateX(${value}%)` }}
            />
          </svg>
        </div>
        {canCancel && <CancelHint owner="bar" binding={job?.cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default Progressbar;
