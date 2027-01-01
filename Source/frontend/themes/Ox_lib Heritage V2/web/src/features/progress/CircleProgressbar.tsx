import { useController } from '../../hooks/useController';
import { CancelHint } from './CancelHint';
import React from 'react';
import BrandMark from '../../components/BrandMark';
import { useConfig } from '../../providers/ConfigProvider';
import ScaleFade from '../../transitions/ScaleFade';
import { useProgress } from './useProgress';
import './progress.css';

// The last minute is at twelve, so the scale starts entirely unlit.
const minutes = Array.from({ length: 60 }, (_, i) => i + 1);
const numerals = ['XII', 'III', 'VI', 'IX'];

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
  const percent = Math.round(value);
  const showPercent = job?.percent !== false;
  const showSeal = config.brandingEnabled && (showPercent || config.brandOpacity > 0);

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
              <circle className="ox-progress-circle__track" r="51" />
              <circle
                className="ox-progress-circle__arc"
                r="51"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - value}
                transform="rotate(-90)"
              />
              <g className="ox-progress-circle__marks">
                {minutes.map((minute) => (
                  <path
                    key={minute}
                    transform={`rotate(${minute * 6})`}
                    d={minute % 5 ? 'M0 -47v3' : 'M0 -47v6'}
                    strokeWidth={minute % 5 ? 0.9 : 1.8}
                    data-filled={value * 0.6 >= minute || undefined}
                  />
                ))}
              </g>
              {!showPercent && numerals.map((numeral, i) => (
                <text key={numeral} x={[0, 34, 0, -34][i]} y={[-32, 3, 38, 3][i]}>
                  {numeral}
                </text>
              ))}
              <g className="ox-progress-circle__hand" style={{ transform: `rotate(${value * 3.6}deg)` }}>
                <path d="M0 -55L4 -46L1 -40H-1L-4 -46Z" />
                {!showPercent && !showSeal && <path d="M0 -41V10" stroke="currentColor" strokeWidth="2" />}
              </g>
              {!showPercent && !showSeal && <circle className="ox-progress-circle__pivot" r="4" />}
            </svg>
            <div className="ox-progress-circle__value">
              {showSeal && (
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
