import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator, { createGauge, type Result } from './indicator';
import './skillcheck.css';

const feedback: Record<Result, string> = {
  locked: 'Locked',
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

// A 0–30 boost scale maps directly to ox_lib's 0–360 travel.
const graduations = Array.from({ length: 61 }, (_, i) => {
  const height = i % 10 === 0 ? 31 : i % 5 === 0 ? 22 : 13;
  return `M${i * 6} 32v-${height}`;
}).join('');
const dialLabels = [0, 5, 10, 15, 20, 25, 30].map((value) => (
  <text key={value} x={value * 12} y="53" textAnchor="middle">
    {value}
  </text>
));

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
                  {result ? feedback[result] : ready ? 'Press now' : 'Turbo boost'}
                </span>
                {prompt}
                {difficulties.length > 1 && (
                  <span className="ox-skill-check__count" aria-label={`Round ${index + 1} of ${difficulties.length}`}>
                    {index + 1} / {difficulties.length}
                  </span>
                )}
              </div>
              <svg className="ox-skill-check__gauge" viewBox="-14 -22 388 88" aria-hidden="true">
                <rect className="ox-skill-check__slot" x="-14" y="-12" width="388" height="76" rx="4" />
                <path className="ox-skill-check__ticks" d={graduations} />
                <path className="ox-skill-check__baseline" d="M0 32H360" />
                <path className="ox-skill-check__pressure" d="M0 32H360" strokeDasharray={`${position} 360`} />
                <rect
                  className="ox-skill-check__target"
                  x={gauge.start}
                  y="-2"
                  width={gauge.end - gauge.start}
                  height="36"
                />
                <path className="ox-skill-check__gate" d={`M${gauge.start} 34V-2H${gauge.end}V34`} />
                <path
                  className="ox-skill-check__needle"
                  transform={`translate(${position} 0)`}
                  d="M-8 -20H8V-10L3 -5V34H-3V-5L-8 -10Z"
                />
                {dialLabels}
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
