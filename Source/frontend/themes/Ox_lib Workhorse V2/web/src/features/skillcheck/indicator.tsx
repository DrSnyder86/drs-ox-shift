import { useEffect, useState } from 'react';
import type { Attempt } from './useSkillInput';
import type { GameDifficulty } from '../../typings';

const presets = {
  easy: { areaSize: 50, speedMultiplier: 1 },
  medium: { areaSize: 40, speedMultiplier: 1.5 },
  hard: { areaSize: 25, speedMultiplier: 1.75 },
};

// Keep ox_lib's 360-unit custom windows. A gauge traverses the whole range once.
export function createGauge(difficulty: GameDifficulty) {
  const { areaSize, speedMultiplier } =
    typeof difficulty === 'object' ? difficulty : presets[difficulty] ?? presets.easy;
  const size = Math.max(1, Math.min(360, areaSize));
  const available = 360 - size;
  const first = Math.min(120, available);
  const start = first + Math.floor(Math.random() * (available - first));
  const duration = 2000 / (speedMultiplier > 0 ? speedMultiplier : 1);
  return { start, end: start + size, duration };
}

export type Result = 'locked' | 'early' | 'late' | 'wrong' | 'timeout';

interface Props {
  gauge: ReturnType<typeof createGauge>;
  attempt: Attempt;
  onResult: (result: Result) => void;
  children: (position: number, ready: boolean) => React.ReactElement;
}

const inWindow = (gauge: Props['gauge'], position: number) => position >= gauge.start && position <= gauge.end;

const Indicator: React.FC<Props> = ({ gauge, attempt, onResult, children }) => {
  const [position, setPosition] = useState(0);

  useEffect(() => {
    let frame: number;
    let start: number | undefined;
    const travel = (time: number) => Math.max(0, (time - (start ?? time)) / gauge.duration) * 360;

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
      if (inWindow(gauge, value)) return finish(value, 'locked');
      finish(value, value < gauge.start ? 'early' : 'late');
    };
    frame = requestAnimationFrame(tick);
    return stop;
  }, [gauge, attempt, onResult]);

  return children(position, inWindow(gauge, position));
};

export default Indicator;
