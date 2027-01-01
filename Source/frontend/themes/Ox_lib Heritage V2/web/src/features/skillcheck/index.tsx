import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator, { createSwing, type Result } from './indicator';
import './skillcheck.css';

const feedback: Record<Result, string> = {
  locked: 'On time',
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
  swing: ReturnType<typeof createSwing>;
  expected: string;
}

function createStage(difficulties: GameDifficulty[], inputs: string[] | undefined, id: number, index = 0): Stage {
  const expected = inputs ? inputs[Math.floor(Math.random() * inputs.length)] : 'e';
  return { id, index, difficulties, inputs, expected, swing: createSwing(difficulties[index]) };
}

// One swing from left to right. Easing applies to both the pendulum and
// the target, so custom areaSize values retain their exact share of time.
const bearing = (position: number) => 67 * Math.cos((position * Math.PI) / 360);
const point = (position: number) => {
  const angle = (bearing(position) * Math.PI) / 180;
  return `${-130 * Math.sin(angle)} ${130 * Math.cos(angle)}`;
};
const arc = (from: number, to: number) => `M${point(from)} A130 130 0 0 0 ${point(to)}`;
const marks = Array.from({ length: 25 }, (_, i) => (
  <path key={i} transform={`rotate(${(i - 12) * 5.5})`} d={i % 3 ? 'M0 114v4' : 'M0 110v8'} />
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
  const { attempt, prompt, cancelHint, longKey } = useSkillInput(stage, running, cancel);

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
  const { index, difficulties, swing } = stage;
  const target = arc(swing.start, swing.end);

  return (
    <section className="ox-skill-check" data-result={result}>
      <Indicator key={stage.id} swing={swing} attempt={attempt} onResult={complete}>
        {(position, inWindow) => {
          const ready = inWindow && !result;
          return (
            <div className="ox-skill-check__dial" data-ready={ready}>
              <svg className="ox-skill-check__face" viewBox="-160 -34 320 194" aria-hidden="true">
                <path className="ox-skill-check__track" d={arc(0, 360)} />
                <g className="ox-skill-check__marks">{marks}</g>
                <path className="ox-skill-check__target" d={target} />
                {[swing.start, swing.end].map((edge) => (
                  <path key={edge} className="ox-skill-check__gate" d="M0 114V144" transform={`rotate(${bearing(edge)})`} />
                ))}
                <g className="ox-skill-check__arm" transform={`rotate(${bearing(position)})`}>
                  {/* Leave clearance for the prompt at every angle. */}
                  <path
                    className="ox-skill-check__stem"
                    d={`M-2 ${longKey ? 50 : 32}H2L1 103L3.5 110L0 130L-3.5 110L-1 103Z`}
                  />
                  <circle className="ox-skill-check__weight" cy="130" r="10" />
                  <path className="ox-skill-check__ruby" d="M0 122L6 130L0 138L-6 130Z" />
                </g>
              </svg>
              {prompt}
              <span className="ox-skill-check__title" role="status">
                {result ? feedback[result] : ready ? 'Press now' : 'Pendulum'}
              </span>
              {difficulties.length > 1 && (
                <span className="ox-skill-check__count" aria-label={`Round ${index + 1} of ${difficulties.length}`}>
                  {index + 1} / {difficulties.length}
                </span>
              )}
            </div>
          );
        }}
      </Indicator>
      {cancelHint}
    </section>
  );
};

export default SkillCheck;
