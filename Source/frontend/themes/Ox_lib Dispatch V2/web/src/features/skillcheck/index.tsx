import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator, { createScan, type Result } from './indicator';
import './skillcheck.css';

const feedback: Record<Result, string> = {
  locked: 'Synced',
  early: 'Too early',
  late: 'Too late',
  wrong: 'Wrong key',
  timeout: 'Time up',
};

interface Stage {
  id: number;
  index: number;
  difficulties: GameDifficulty[];
  inputs?: string[];
  scan: ReturnType<typeof createScan>;
  expected: string;
}

function createStage(difficulties: GameDifficulty[], inputs: string[] | undefined, id: number, index = 0): Stage {
  const expected = inputs ? inputs[Math.floor(Math.random() * inputs.length)] : 'e';
  return { id, index, difficulties, inputs, expected, scan: createScan(difficulties[index]) };
}

// The crest is x=0: the white peak and scoring coordinate travel together.
const pulse = 'M-34 0H-23Q-20 0 -18 -5T-13 0H-9L-6 10L0 -25L6 20L11 0H15Q19 -11 23 0H32';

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
        }, 360);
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
  const { index, difficulties, scan } = stage;
  return (
    <section className="ox-skill-check" data-result={result}>
      <Indicator key={stage.id} scan={scan} attempt={attempt} onResult={complete}>
        {(position, inWindow) => {
          const ready = inWindow && !result;
          return (
            <div className="ox-skill-check__dial" data-ready={ready}>
              <div className="ox-skill-check__caption">
                {prompt}
                <span className="ox-skill-check__title" role="status">
                  {result ? feedback[result] : ready ? 'Press now' : 'Signal sync'}
                </span>
                {difficulties.length > 1 && (
                  <span className="ox-skill-check__count" aria-label={`Round ${index + 1} of ${difficulties.length}`}>
                    {index + 1} / {difficulties.length}
                  </span>
                )}
              </div>
              <svg className="ox-skill-check__scope" viewBox="0 -38 360 76" aria-hidden="true">
                <rect className="ox-skill-check__target" x={scan.start} y="-34" width={scan.end - scan.start} height="68" rx="4" />
                <path className="ox-skill-check__baseline" d="M0 0H360" />
                <g className="ox-skill-check__trace" transform={`translate(${position} 0)`}>
                  <path className="ox-skill-check__tail" d="M-360 0H-34" />
                  <path d={pulse} />
                  <circle cy="-25" r="3.5" />
                </g>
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
