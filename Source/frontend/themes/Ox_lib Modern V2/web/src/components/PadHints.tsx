import { useControllerState } from '../hooks/useController';
import './PadHints.css';

const labels = {
  select: 'A', back: 'B', prev: 'LB', next: 'RB', move: 'D-pad up and down', change: 'D-pad left and right',
  up: 'D-pad up', down: 'D-pad down', left: 'D-pad left', right: 'D-pad right',
};
const psLabels = { ...labels, select: 'Cross', back: 'Circle', prev: 'L1', next: 'R1' };
const rotation = { up: 0, right: 90, down: 180, left: 270 };
type KeyName = keyof typeof labels;

// Match the ox_target V2 face buttons. Drawing the marks avoids font fallback in FiveM.
function glyph(name: KeyName, ps: boolean) {
  if (name === 'select') return <path d={ps ? 'M6 6 18 18M6 18 18 6' : 'M6 18.5 11.4 5.5H12.6L18 18.5M8.1 14h7.8'} />;
  if (name === 'back') return ps ? <circle cx="12" cy="12" r="7.5" /> :
    <path d="M6.5 5.4H12.7C17.9 5.4 17.9 11.6 12.7 11.6H6.5M6.5 5.4V18.6H13C19 18.6 19 11.6 13 11.6" />;
  if (name === 'prev' || name === 'next') {
    return (
      <g strokeWidth="2.75" transform={ps ? 'translate(0.5 0)' : undefined}>
        <path d={name === 'prev' ? 'M5 5.5V18.5H13' : 'M5 18.5V5.5H10A3.4 3.4 0 0 1 10 12.3H5M9 12.3L14 18.5'} />
        <path d={ps ? 'M19.5 9L23 5.5V18.5M20 18.5H26' : 'M19 5.5V18.5H24A3.3 3.3 0 0 0 24 12H19M19 5.5H23.5A3.25 3.25 0 0 1 23.5 12'} />
      </g>
    );
  }
  if (name === 'move' || name === 'change') return (
    <path transform={name === 'change' ? 'rotate(90 12 12)' : undefined}
      d="M7 8L12 3L17 8M7 16L12 21L17 16" strokeWidth="3" />
  );
  return <path transform={`rotate(${rotation[name]} 12 12)`} d="M5 12L12 5L19 12M12 5V19" />;
}

export function PadKey({ name }: { name: KeyName }) {
  const ps = useControllerState().symbols === 'playstation';
  const bumper = name === 'prev' || name === 'next';
  return (
    <span className="ox-pad-key" data-key={name} data-ps={ps || undefined}
      role="img" aria-label={(ps ? psLabels : labels)[name]}>
      <svg viewBox={bumper ? '-4 -1.5 40 27' : '-2 -2 28 28'} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {glyph(name, ps)}
      </svg>
    </span>
  );
}

export function PadHints({ allowBack = true, adjust = false, pages = false, toggle = false }: {
  allowBack?: boolean; adjust?: boolean; pages?: boolean; toggle?: boolean;
}) {
  const { active } = useControllerState();
  const progress = active === 'bar' || active === 'circle';
  return (
    <div className="ox-pad-hints" data-for={active}>
      {!progress && active !== 'radial' && <span><PadKey name="move" /> Move</span>}
      {adjust && <span><PadKey name="change" /> Change</span>}
      {pages && <span><PadKey name="prev" /><PadKey name="next" /> Page</span>}
      {!progress && <span><PadKey name="select" /> {toggle ? 'Toggle' : 'Select'}</span>}
      {allowBack && <span><PadKey name="back" /> {progress ? 'Cancel' : 'Back'}</span>}
    </div>
  );
}

