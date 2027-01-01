import { useSkillInput } from './useSkillInput';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { useOxReducedMotion } from '../../hooks/useOxReducedMotion';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty, SkillCheckProps } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import Indicator from './indicator';
import { inWindow, makeTarget, parseStyle, styleTitles, type ShiftResult, type Target } from './timing';
import Tachometer from './Tachometer';
import { RevMatch, Precision } from './Lanes';
import './skillcheck.css';

const feedback = { perfect: 'Perfect', good: 'Good', near: 'Near miss', failed: 'Failed' };
const cues = { perfect: 'perfectShift', good: 'gearShift', near: 'warning', failed: 'error' } as const;
const instruments = { rev_match: RevMatch, precision: Precision, tachometer: Tachometer };

interface Stage {
  id: number;
  index: number;
  difficulties: GameDifficulty[];
  inputs?: string[];
  target: Target;
  expected: string;
}

function createStage(data: SkillCheckProps, id: number, index = 0): Stage {
  const difficulties = Array.isArray(data.difficulty) ? data.difficulty : [data.difficulty];
  const inputs = data.inputs?.length ? data.inputs.map((k) => k.toLowerCase()) : undefined;
  const expected = inputs ? inputs[Math.floor(Math.random() * inputs.length)] : 'e';
  return { id, index, difficulties, inputs, expected, target: makeTarget(difficulties[index], parseStyle(data.style)) };
}

export default function SkillCheck() {
  const reduced = useOxReducedMotion();
  const [stage, setStage] = useState<Stage | null>(null);
  const [result, setResult] = useState<ShiftResult>();
  const current = useRef<Stage | null>(null);
  const sequence = useRef(0);
  const timer = useRef<number>();
  const start = (next: Stage) => {
    current.current = next;
    setStage(next);
    setResult(undefined);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useNuiEvent<SkillCheckProps>('startSkillCheck', (data) => {
    window.clearTimeout(timer.current);
    start(createStage(data, ++sequence.current));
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

  const shift = !!stage && stage.index + 1 < stage.difficulties.length && (result === 'perfect' || result === 'good');
  const running = !!stage && (!result || shift);
  const { attempt, prompt, cancelHint } = useSkillInput(stage, running, cancel);

  const complete = useCallback(
    (rating: ShiftResult) => {
      if (!stage || current.current !== stage) return;
      const { index, difficulties, inputs, target } = stage;
      const pass = rating === 'perfect' || rating === 'good';
      playThemeSound(cues[rating]);
      setResult(rating);
      if (pass && index + 1 < difficulties.length) {
        timer.current = window.setTimeout(() => {
          if (current.current !== stage) return;
          start(createStage({ difficulty: difficulties, inputs, style: target.style }, ++sequence.current, index + 1));
        }, 420);
        return;
      }
      // Release FiveM focus immediately. The result has no active key listener.
      current.current = null;
      void fetchNui('skillCheckOver', pass);
      // Only standalone practice keeps the final score on screen until replay.
      if ((!import.meta.env.DEV && import.meta.env.MODE !== 'preview') || document.querySelector('.ox-pad-test')) {
        timer.current = window.setTimeout(() => setStage(null), 520);
      }
    },
    [stage]
  );

  if (!stage) return null;
  const { index, difficulties, target } = stage;
  const { style } = target;
  const Instrument = instruments[style];

  return (
    <section
      className="ox-skill-check"
      data-style={style}
      data-result={result}
      data-shifting={shift || undefined}
      data-reduced={reduced || undefined}
    >
      <div className="ox-skill-check__caption">
        <span className="ox-skill-check__title">{styleTitles[style]}</span>
        <span role="status" className="ox-skill-check__result">
          {result && feedback[result]}
        </span>
        <span className="ox-skill-check__count">
          {index + 1} / {difficulties.length}
        </span>
      </div>
      <Indicator key={stage.id} target={target} attempt={attempt} onResult={complete}>
        {(position) => {
          const ready = !result && inWindow(target, position);
          return (
            <div className="ox-skill-check__dial" data-ready={ready} data-result={result}>
              <Instrument {...target} position={position} ready={ready} result={result} prompt={prompt} />
            </div>
          );
        }}
      </Indicator>
      {difficulties.length > 1 && difficulties.length <= 12 && (
        <div className="ox-skill-check__stages" aria-hidden="true">
          {difficulties.map((_, i) => (
            <span key={i} data-stage={i < index ? 'done' : i === index ? 'current' : 'next'} />
          ))}
        </div>
      )}
      {cancelHint}
    </section>
  );
}
