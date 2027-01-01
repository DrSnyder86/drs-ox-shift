import { useEffect, useState } from 'react';
import type { Attempt } from './useSkillInput';
import type { GameDifficulty } from '../../typings';

const presets = {
  easy: { areaSize: 76, speedMultiplier: 1 },
  medium: { areaSize: 60, speedMultiplier: 1.5 },
  hard: { areaSize: 48, speedMultiplier: 1.75 },
};

// Keep ox_lib's 360-unit custom windows. A swing traverses the whole range once.
export function createSwing(difficulty: GameDifficulty) {
  const custom = typeof difficulty === 'object';
  const { areaSize, speedMultiplier } = custom ? difficulty : presets[difficulty] ?? presets.easy;
  const size = Math.max(1, Math.min(360, areaSize));
  const available = 360 - size;
  const first = Math.min(136, available);
  const start = first + Math.random() * Math.max(0, available - first - 60);
  const duration = (custom ? 2000 : 2520) / (speedMultiplier > 0 ? speedMultiplier : 1);
  return { start, end: start + size, duration };
}

export type Result = 'locked' | 'early' | 'late' | 'wrong' | 'timeout';

interface Props {
  swing: ReturnType<typeof createSwing>;
  attempt: Attempt;
  onResult: (result: Result) => void;
  children: (position: number, ready: boolean) => React.ReactElement;
}

const inWindow = (swing: Props['swing'], position: number) => position >= swing.start && position <= swing.end;

const Indicator: React.FC<Props> = ({ swing, attempt, onResult, children }) => {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    let frame: number;
    let start: number | undefined;
    const travel = (time: number) => Math.max(0, (time - (start ?? time)) / swing.duration) * 360;

    const stop = () => {
      attempt.current = undefined;
      cancelAnimationFrame(frame);
    };
    const finish = (value: number, result: Result) => {
      stop();
      setPosition(value);
      onResult(result);
    };
    const tick = (time: number) => {
      start ??= time;
      const value = travel(time);
      if (value >= 360) return finish(360, 'timeout');
      setPosition(value);
      frame = requestAnimationFrame(tick);
    };
    // Score each device on the same clock without waiting for another frame.
    attempt.current = (time, matches) => {
      const value = travel(time);
      if (value >= 360) return finish(360, 'timeout');
      if (!matches) return finish(value, 'wrong');
      if (inWindow(swing, value)) return finish(value, 'locked');
      finish(value, value < swing.start ? 'early' : 'late');
    };
    frame = requestAnimationFrame(tick);
    return stop;
  }, [swing, attempt, onResult]);

  return children(position, inWindow(swing, position));
};

export default Indicator;
