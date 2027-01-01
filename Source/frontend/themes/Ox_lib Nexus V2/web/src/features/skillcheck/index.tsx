import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator, { createGauge, type Result } from './indicator';
import './skillcheck.css';

const feedback: Record<Result, string> = {
  locked: 'In sync',
  early: 'Too early',
  late: 'Too late',
  wrong: 'Wrong key',
  timeout: 'Timed out',
};

interface Stage {
  id: number;
  index: number;
  difficulties: GameDifficulty[];
  inputs?: string[];
  gauge: ReturnType<typeof createGauge>;
  expected: string;
}

function createStage(difficulties: GameDifficulty[], inputs: string[] | undefined, id: number, index = 0): Stage {
  const expected = inputs ? inputs[Math.floor(Math.random() * inputs.length)] : 'e';
  return { id, index, difficulties, inputs, expected, gauge: createGauge(difficulties[index]) };
}

// A fixed waveform keeps each pass predictable. SVG units match ox_lib's
// 360-unit skill window so even custom difficulties line up with the cursor.
const waveform = Array.from({ length: 72 }, (_, i) => {
  const peak = (1 - (i % 12) / 12) * 12;
  const height = Math.round(3 + peak + 6 * Math.sin(i * 1.1) ** 2);
  return `M${5 * i + 2.5} ${-height}v${2 * height}`;
}).join('');

const SkillCheck: React.FC = () => {
  const [stage, setStage] = useState<Stage | null>(null);
  const [result, setResult] = useState<Result>();
  const current = useRef<Stage | null>(null);
  const sequence = useRef(0);
  const timer = useRef<number>();

  const start = (next: Stage) => {
    current.current = next;
    setStage(next);
    setResult(undefined);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useNuiEvent<{ difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] }>('startSkillCheck', (data) => {
    window.clearTimeout(timer.current);
    const difficulties = Array.isArray(data.difficulty) ? data.difficulty : [data.difficulty];
    const inputs = data.inputs?.length ? data.inputs.map((key) => key.toLowerCase()) : undefined;
    start(createStage(difficulties, inputs, ++sequence.current));
  });

  const cancel = () => {
    window.clearTimeout(timer.current);
    setStage(null);
    if (!current.current) return;
    current.current = null;
    playThemeSound('cancel');
    void fetchNui('skillCheckOver', false);
  };
  useNuiEvent('skillCheckCancel', cancel);

  const running = !!stage && (!result || (result === 'locked' && stage.index + 1 < stage.difficulties.length));
  const { attempt, prompt, cancelHint } = useSkillInput(stage, running, cancel);

  const complete = useCallback(
    (outcome: Result) => {
      if (!stage || current.current !== stage) return;
      setResult(outcome);
      const pass = outcome === 'locked';
      const { index, difficulties, inputs } = stage;
      if (pass && index + 1 < difficulties.length) {
        playThemeSound('tick');
        timer.current = window.setTimeout(() => {
          if (current.current === stage) start(createStage(difficulties, inputs, ++sequence.current, index + 1));
        }, 280);
        return;
      }
      // Release input immediately, even while the final feedback is still visible.
      current.current = null;
      playThemeSound(pass ? 'success' : 'error');
      void fetchNui('skillCheckOver', pass);
      // Only standalone practice keeps the final score on screen until replay.
      if ((!import.meta.env.DEV && import.meta.env.MODE !== 'preview') || document.querySelector('.ox-pad-test')) {
        timer.current = window.setTimeout(() => setStage(null), 520);
      }
    },
    [stage]
  );

  if (!stage) return null;
  const { index, difficulties, gauge } = stage;

  return (
    <section className="ox-skill-check" data-result={result}>
      <Indicator key={stage.id} gauge={gauge} attempt={attempt} onResult={complete}>
        {(position, inWindow) => {
          const ready = inWindow && !result;
          return (
            <div className="ox-skill-check__dial" data-ready={ready}>
              <div className="ox-skill-check__caption">
                <span className="ox-skill-check__title" role="status">
                  {result ? feedback[result] : ready ? 'Press now' : 'Beat match'}
                </span>
                {prompt}
                {difficulties.length > 1 && (
                  <span className="ox-skill-check__count" aria-label={`Round ${index + 1} of ${difficulties.length}`}>
                    {index + 1} / {difficulties.length}
                  </span>
                )}
              </div>
              <svg className="ox-skill-check__gauge" viewBox="-10 -45 380 90" aria-hidden="true">
                <defs>
                  <clipPath id="nx-played">
                    <rect x="0" y="-24" width={position} height="48" />
                  </clipPath>
                  <clipPath id="nx-window">
                    <rect x={gauge.start} y="-24" width={gauge.end - gauge.start} height="48" />
                  </clipPath>
                </defs>
                <rect
                  className="ox-skill-check__target"
                  x={gauge.start}
                  y="-27"
                  width={gauge.end - gauge.start}
                  height="54"
                  rx="5"
                />
                <g className="ox-skill-check__wave">
                  <path className="ox-skill-check__shadow" d={waveform} />
                  <path className="ox-skill-check__remaining" d={waveform} />
                  <path className="ox-skill-check__played" d={waveform} clipPath="url(#nx-played)" />
                  <path className="ox-skill-check__beat" d={waveform} clipPath="url(#nx-window)" />
                </g>
                <path
                  className="ox-skill-check__playhead"
                  transform={`translate(${position} 0)`}
                  d="M-7 -36H7L2 -28V28L7 36H-7L-2 28V-28Z"
                />
              </svg>
            </div>
          );
        }}
      </Indicator>
      {cancelHint}
    </section>
  );
};

export default SkillCheck;
