import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator, { createScan, type Result } from './indicator';
import './skillcheck.css';

const feedback: Record<Result, string> = {
  locked: 'Locked',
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

// The target band's edges and the moving reticle share the scoring scale.
const radius = (position: number) => 108 - (position / 360) * 74;
const square = (r: number) => `M-${r} -${r}H${r}V${r}H-${r}Z`;
const corners = [0, 90, 180, 270];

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
  const band = square(radius(scan.start)) + square(radius(scan.end));

  return (
    <section className="ox-skill-check" data-result={result}>
      <Indicator key={stage.id} scan={scan} attempt={attempt} onResult={complete}>
        {(position, inWindow) => {
          const ready = inWindow && !result;
          const r = radius(position);
          return (
            <div className="ox-skill-check__dial" data-ready={ready}>
              <svg className="ox-skill-check__scope" viewBox="-115 -115 230 230" aria-hidden="true">
                <path className="ox-skill-check__target" d={band} fillRule="evenodd" />
                {corners.map((angle) => (
                  <g key={angle} transform={`rotate(${angle})`}>
                    <path className="ox-skill-check__scale" d="M-108 0H-34 M-100 -5v10 M-80 -3v6 M-60 -5v10 M-40 -3v6" />
                    <path
                      className="ox-skill-check__bracket"
                      transform={`translate(${-r} ${-r})`}
                      d="M0 20V0H20"
                    />
                  </g>
                ))}
              </svg>
              {prompt}
              <div className="ox-skill-check__caption">
                <span className="ox-skill-check__title" role="status">
                  {result ? feedback[result] : ready ? 'Press now' : 'Target lock'}
                </span>
                <span className="ox-skill-check__count">
                  {index + 1} / {difficulties.length}
                </span>
              </div>
            </div>
          );
        }}
      </Indicator>
      {cancelHint}
    </section>
  );
};

export default SkillCheck;
