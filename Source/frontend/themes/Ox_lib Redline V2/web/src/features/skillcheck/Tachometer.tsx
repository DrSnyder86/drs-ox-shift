import type { GaugeProps } from './timing';
import './tachometer.css';

// Match the progress dial's sweep. Normalizing the arc to 360 puts the
// needle and both windows in the controller's units, including custom checks.
const angle = (position: number) => 138 + (position * 264) / 360;
const point = (position: number) => {
  const radians = (angle(position) * Math.PI) / 180;
  return `${92 * Math.cos(radians)} ${92 * Math.sin(radians)}`;
};
const arc = `M${point(0)} A92 92 0 1 1 ${point(360)}`;

const divisions = Array.from({ length: 21 }, (_, i) => (
  <path
    key={i}
    className={i % 5 === 0 ? 'ox-tach__major' : 'ox-tach__minor'}
    d={i % 5 === 0 ? 'M64 0H79' : 'M72 0H79'}
    transform={`rotate(${angle(i * 18)})`}
  />
));

export default function Tachometer({
  position,
  start,
  end,
  perfectStart,
  perfectEnd,
  ready,
  prompt,
  result,
}: GaugeProps) {
  return (
    <div className="ox-tach" data-ready={ready} data-result={result}>
      <svg className="ox-tach__face" viewBox="-110 -110 220 190" aria-hidden="true">
        <path className="ox-tach__track" d={arc} />
        <path className="ox-tach__travel" d={arc} pathLength="360" strokeDasharray={`${position} 360`} />
        {divisions}
        <path className="ox-tach__window" d={arc} pathLength="360" strokeDasharray={`0 ${start} ${end - start} 360`} />
        <path
          className="ox-tach__perfect"
          d={arc}
          pathLength="360"
          strokeDasharray={`0 ${perfectStart} ${perfectEnd - perfectStart} 360`}
        />
        <g className="ox-tach__needle" transform={`rotate(${angle(position)})`}>
          <path d="M48 -4L104 -1.5L107 0L104 1.5L48 4Z" />
        </g>
      </svg>
      {prompt}
    </div>
  );
}
