import { useEffect, useState } from 'react';
import type { Attempt } from './useSkillInput';
import { grade, travel, type ShiftResult, type Target } from './timing';

interface Props {
  target: Target;
  attempt: Attempt;
  onResult: (result: ShiftResult) => void;
  children: (position: number) => React.ReactElement;
}

export default function Indicator({ target, attempt, onResult, children }: Props) {
  const [position, setPosition] = useState(0);
  useEffect(() => {
    let frame = 0;
    let start: number | undefined;
    let finished = false;
    const finish = (value: number, result: ShiftResult) => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      attempt.current = undefined;
      setPosition(value);
      onResult(result);
    };
    const tick = (now: number) => {
      start ??= now;
      const fraction = (now - start) / target.duration;
      if (fraction >= 1) return finish(360, 'failed');
      setPosition(travel(target.style, fraction));
      frame = requestAnimationFrame(tick);
    };
    // Score each device on the same clock without waiting for another frame.
    attempt.current = (time, matches) => {
      const elapsed = start === undefined ? 0 : Math.max(0, time - start);
      const value = travel(target.style, elapsed / target.duration);
      finish(value, matches && elapsed < target.duration ? grade(target, value) : 'failed');
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      attempt.current = undefined;
    };
  }, [target, attempt, onResult]);
  return children(position);
}
