import { useId } from 'react';
import type { GaugeProps } from './timing';

function WindowBand({ start, end, perfectStart, perfectEnd }: GaugeProps) {
  return (
    <>
      <rect x={start} y="-13" height="26" width={end - start} className="ox-skill-check__target" />
      <rect
        x={perfectStart}
        y="-16"
        height="32"
        width={perfectEnd - perfectStart}
        className="ox-skill-check__perfect"
      />
    </>
  );
}

export function RevMatch(props: GaugeProps) {
  const clip = useId();
  const { position, start, end, ready, prompt } = props;
  const band = position > end ? 'limit' : ready ? 'shift' : position > start - 55 ? 'warm' : 'cool';
  return (
    <>
      {prompt}
      <svg
        className="ox-skill-check__lane ox-skill-check__rev"
        viewBox="-12 -34 384 68"
        preserveAspectRatio="none"
        aria-hidden="true"
        data-band={band}
      >
        <clipPath id={clip}>
          <path d="M0 3Q192 1 360 -21V19H0Z" />
        </clipPath>
        <g transform="translate(2 0) skewX(-14)">
          <g clipPath={`url(#${clip})`}>
            <rect x="0" y="-22" width="360" height="41" className="ox-skill-check__bed" />
            <g className="ox-skill-check__revs">
              <rect x="0" y="-22" width={position} height="41" className="ox-skill-check__build" />
            </g>
            <rect x={start} y="-22" width={end - start} height="41" className="ox-skill-check__target" />
            <rect
              x={props.perfectStart}
              y="-22"
              width={props.perfectEnd - props.perfectStart}
              height="41"
              className="ox-skill-check__perfect"
            />
          </g>

          <path className="ox-skill-check__bracket" d={`M${start} 22v4H${end}v-4`} />
          <g className="ox-skill-check__revs">
            <path
              className="ox-skill-check__needle"
              transform={`translate(${position} 0)`}
              d="M-8 -27H8L2 -18V22H-2V-18Z"
            />
          </g>
        </g>
      </svg>
    </>
  );
}

export function Precision(props: GaugeProps) {
  const { prompt, position } = props;
  return (
    <>
      {prompt}
      <svg className="ox-skill-check__lane" viewBox="-12 -28 384 56" preserveAspectRatio="none" aria-hidden="true">
        <path className="ox-skill-check__track" d="M0 0H360" />
        <path className="ox-skill-check__travel" d={`M0 0H${position}`} />
        <WindowBand {...props} />
        <path className="ox-skill-check__trail" d={`M${Math.max(0, position - 22)} 0H${position}`} />
        <path
          transform={`translate(${position} 0)`}
          className="ox-skill-check__needle"
          d="M-8 -23H8L2 -14V14L8 23H-8L-2 14V-14Z"
        />
      </svg>
    </>
  );
}
