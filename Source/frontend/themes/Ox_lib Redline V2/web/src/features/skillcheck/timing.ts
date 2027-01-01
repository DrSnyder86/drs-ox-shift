import type { GameDifficulty } from '../../typings';

export const skillStyles = ['rev_match', 'precision', 'tachometer'] as const;
export type SkillStyle = (typeof skillStyles)[number];
export const styleTitles: Record<SkillStyle, string> = {
  rev_match: 'Rev Match',
  precision: 'Precision',
  tachometer: 'Tachometer',
};
export function parseStyle(value: unknown): SkillStyle {
  return skillStyles.find((style) => style === value) ?? 'rev_match';
}

export type ShiftResult = 'perfect' | 'good' | 'near' | 'failed';

export interface GaugeProps {
  position: number;
  start: number;
  end: number;
  perfectStart: number;
  perfectEnd: number;
  ready: boolean;
  prompt: React.ReactElement;
  result?: ShiftResult;
}

export interface Target extends Pick<GaugeProps, 'start' | 'end' | 'perfectStart' | 'perfectEnd'> {
  duration: number;
  style: SkillStyle;
}

// Use ox_lib's 360 units for both straight and circular instruments.
const difficulties = {
  easy: { areaSize: 80, speedMultiplier: 1 },
  medium: { areaSize: 62, speedMultiplier: 1.5 },
  hard: { areaSize: 46, speedMultiplier: 1.75 },
};

export function travel(style: SkillStyle, fraction: number) {
  const t = Math.min(1, Math.max(0, fraction));
  return 360 * (style === 'rev_match' ? t * (0.72 + 0.28 * t) : t);
}
export function makeTarget(difficulty: GameDifficulty, style: SkillStyle): Target {
  const custom = typeof difficulty === 'object';
  const { areaSize, speedMultiplier } = custom ? difficulty : difficulties[difficulty] ?? difficulties.easy;
  const width = Math.min(360, Math.max(1, areaSize + (!custom && style === 'precision' ? 8 : 0)));
  const available = 360 - width;
  const first = Math.min(style === 'rev_match' ? 164 : 120, available);
  const start = first + Math.random() * Math.max(0, available - first - 18);
  const end = start + width;
  return {
    style,
    start,
    end,
    perfectStart: start + width * 0.3,
    perfectEnd: end - width * 0.3,
    duration: 2000 / (speedMultiplier > 0 ? speedMultiplier : 1),
  };
}

export const inWindow = (target: Target, position: number) => position >= target.start && position <= target.end;

export function grade(target: Target, position: number): ShiftResult {
  if (position >= target.perfectStart && position <= target.perfectEnd) return 'perfect';
  if (inWindow(target, position)) return 'good';
  const miss = Math.max(target.start - position, position - target.end);
  return miss <= Math.min(18, (target.end - target.start) * 0.3) ? 'near' : 'failed';
}
