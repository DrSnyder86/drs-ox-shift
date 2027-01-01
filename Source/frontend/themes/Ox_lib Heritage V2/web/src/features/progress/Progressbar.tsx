import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import ScaleFade from '../../transitions/ScaleFade';
import BrandMark from '../../components/BrandMark';
import { useProgress } from './useProgress';
import './progress.css';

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

  return (
    <div className="ox-progress-linear-stage">
      <ScaleFade visible={visible} fadeOnly onExitComplete={complete}>
        <div
          className="ox-progress-linear"
          role="progressbar"
          aria-label={job?.label || 'Progress'}
          aria-valuenow={percent}
        >
          <span className="ox-progress-linear__percent">
            {percent}<small>%</small>
          </span>
          <div className="ox-progress-linear__body">
            <div className="ox-progress-linear__header">
              <span className="ox-progress-linear__label">{job?.label}</span>
              <BrandMark variant="signature" className="ox-progress-linear__signature" />
            </div>
            <div className="ox-progress-linear__track" aria-hidden="true">
              <div className="ox-progress-linear__fill" style={{ transform: `translateX(${value - 100}%)` }} />
            </div>
          </div>
        </div>
        {canCancel && <CancelHint owner="bar" binding={job?.cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default Progressbar;
