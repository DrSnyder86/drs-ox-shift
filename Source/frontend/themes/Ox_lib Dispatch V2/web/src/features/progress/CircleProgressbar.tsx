import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';
import ScaleFade from '../../transitions/ScaleFade';
import { useProgress } from './useProgress';
import './progress.css';

const CircleProgressbar: React.FC = () => {
  const { job, value, visible, complete } = useProgress('circleProgress');
  const canCancel = job?.canCancel === true;
  useController('circle', visible, ({ action }) => {
    // FiveM validates cancellation in Lua. Only the browser fixture emulates that decision here.
    if ((import.meta.env.DEV || import.meta.env.MODE === 'preview') && !(window as any).invokeNative &&
        canCancel && action === 'back') {
      window.dispatchEvent(new MessageEvent('message', { data: { action: 'progressCancel' } }));
    }
  });
  const { config } = useConfig();
  const segments = React.useId();
  const percent = Math.round(value);
  const showPercent = job?.percent !== false;
  const showBadge = config.brandingEnabled && (showPercent || config.brandOpacity > 0);

  return (
    <div className={`ox-progress-circle-stage ox-progress-circle-stage--${job?.position || 'middle'}`}>
      <ScaleFade visible={visible} fadeOnly onExitComplete={complete}>
        <div
          className="ox-progress-circle"
          role="progressbar"
          aria-label={job?.label || 'Progress'}
          aria-valuenow={percent}
        >
          <div className="ox-progress-circle__frame">
            <svg className="ox-progress-circle__svg" viewBox="-60 -60 120 120" aria-hidden="true">
              <defs>
                <mask id={segments} style={{ maskType: 'alpha' }}>
                  <circle r="47" fill="none" stroke="currentColor" strokeWidth="12" pathLength="100" strokeDasharray="11.5 1" strokeDashoffset="-0.5" />
                </mask>
              </defs>
              <g transform="rotate(-90)" mask={`url(#${segments})`}>
                <circle className="ox-progress-circle__track" r="47" />
                <circle
                  className="ox-progress-circle__arc"
                  r="47"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 - value}
                />
              </g>
              {!showBadge && !showPercent && (
                <g className="ox-progress-circle__beacon">
                  <path d="M-12 -12a17 17 0 0 0 0 24M12 -12a17 17 0 0 1 0 24M-19 -19a27 27 0 0 0 0 38M19 -19a27 27 0 0 1 0 38" />
                  <circle r="6" />
                </g>
              )}
            </svg>
            <div className="ox-progress-circle__value">
              {showBadge && (
                <BrandMark variant={showPercent ? 'compact' : 'ring'} className="ox-progress-circle__signature" />
              )}
              {showPercent && (
                <span className="ox-progress-circle__percent">
                  <strong>{percent}</strong>
                  <small>%</small>
                </span>
              )}
            </div>
          </div>
          {job?.label && <div className="ox-progress-circle__label">{job.label}</div>}
        </div>
        {canCancel && <CancelHint owner="circle" binding={job?.cancelKey} />}
      </ScaleFade>
    </div>
  );
};

export default CircleProgressbar;
