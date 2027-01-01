import { Keycap, keyLabel } from '../../components/Keycap';
import { useControlHints, useControllerState } from '../../hooks/useController';
import { useCallback, useRef, useState } from 'react';
import { PadKey } from '../../components/PadHints';
import { useLocales } from '../../providers/LocaleProvider';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import Indicator from './indicator';
import { fetchNui } from '../../utils/fetchNui';
import type { GameDifficulty, SkillCheckProps } from '../../typings';
import { playThemeSound } from '../../utils/themeAudio';
import './skillcheck.css';

// The ruler, target and leading edge share Indicator's 360-unit coordinates.
const graduations = Array.from({ length: 73 }, (_, index) => {
  const x = index * 5;
  const major = index % 6 === 0;
  return (
    <g key={x}>
      <path d={`M${x} 20v${major ? 11 : index % 3 ? 4 : 7}`} />
      {major && <text x={x} y="13">{String(index / 6).padStart(2, '0')}</text>}
    </g>
  );
});

function Tuner({ rotation, start, width }: { rotation: number; start: number; width: number }) {
  const value = rotation + 90;
  const end = start + width;
  return (
    <svg className="ox-skill-check__scale" viewBox="0 0 392 58" aria-hidden="true">
      <g transform="translate(16 0)">
        <g className="ox-skill-check__marks">{graduations}</g>
        <rect className="ox-skill-check__rail" y="34" width="360" height="7" />
        <g className="ox-skill-check__target">
          <rect x={start} y="18" width={width} height="25" />
          <path d={`M${start} 18V43H${end}V18ZM${start} 18v-2M${end} 18v-2`} />
        </g>
        <rect className="ox-skill-check__fill" y="34" width={value} height="7" />
        <g transform={`translate(${value} 0)`}>
          <path className="ox-skill-check__needle" d="M0 17v28" />
          <path className="ox-skill-check__pointer" d="M-7 54l7-10 7 10Z" />
        </g>
      </g>
    </svg>
  );
}

const directions = ['up', 'right', 'down', 'left'] as const;
const movementKeys = ['w', 'd', 's', 'a'];
const directionFor = (key: string) =>
  directions.find((dir, i) => key === movementKeys[i] || key === 'arrow' + dir);

// Keep the script's chosen key for keyboard players, even across device changes.
function padAction({ keys, key }: SkillCheckProps) {
  if (!keys || keys.length < 2) return 'select';
  // Partial matches in custom lists (e.g. A, B, C, D) must not alias two prompts.
  const mapped = keys.map(directionFor);
  const index = keys.indexOf(key);
  if (!mapped.includes(undefined) && new Set(mapped).size === keys.length) return mapped[index]!;
  return directions[index % directions.length];
}

const getRandomAngle = (min: number, max: number) => Math.floor(Math.random() * (max - min)) + min;

// Slightly wider and slower presets; script-supplied windows pass through unchanged.
const presets = {
  easy: { areaSize: 58, speedMultiplier: 0.95 },
  medium: { areaSize: 46, speedMultiplier: 1.4 },
  hard: { areaSize: 30, speedMultiplier: 1.65 },
};

const tuning = (difficulty: GameDifficulty) =>
  typeof difficulty === 'object' ? difficulty : presets[difficulty];

const SkillCheck: React.FC = () => {
  const [currentStage, setCurrentStage] = useState(1);
  const [totalStages, setTotalStages] = useState(1);
  const [visible, setVisible] = useState(false);
  const hints = useControlHints();
  const { active, usingPad, symbols } = useControllerState();
  const { locale } = useLocales();
  const dataRef = useRef<{ difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] } | null>(null);
  const dataIndexRef = useRef<number>(0);
  const [skillCheck, setSkillCheck] = useState<SkillCheckProps>({
    angle: 0,
    difficultyOffset: presets.easy.areaSize,
    difficulty: 'easy',
    key: 'e',
  });

  useNuiEvent('startSkillCheck', (data: { difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] }) => {
    if (!data.inputs?.length) data = { ...data, inputs: undefined };
    dataRef.current = data;
    dataIndexRef.current = 0;
    setCurrentStage(1);
    setTotalStages(Array.isArray(data.difficulty) ? data.difficulty.length : 1);
    const gameData = Array.isArray(data.difficulty) ? data.difficulty[0] : data.difficulty;
    const offset = tuning(gameData).areaSize;
    const randomKey = data.inputs ? data.inputs[Math.floor(Math.random() * data.inputs.length)] : 'e';
    setSkillCheck({
      angle: -90 + getRandomAngle(120, 360 - offset),
      difficultyOffset: offset,
      difficulty: gameData,
      keys: data.inputs?.map((input) => input.toLowerCase()),
      key: randomKey.toLowerCase(),
    });

    setVisible(true);
  });

  const finish = useCallback((success: boolean, cancelled = false) => {
    if (!dataRef.current) return;
    dataRef.current = null;
    setVisible(false);
    playThemeSound(cancelled ? 'cancel' : success ? 'success' : 'error');
    void fetchNui('skillCheckOver', success);
  }, []);

  useNuiEvent('skillCheckCancel', () => finish(false, true));

  // The indicator's clock must not restart when the prompt or device changes.
  const handleComplete = useCallback((success: boolean, cancelled = false) => {
    if (!dataRef.current) return;
    const { difficulty } = dataRef.current;

    if (!success || !Array.isArray(difficulty) || dataIndexRef.current >= difficulty.length - 1) {
      return finish(success, cancelled);
    }

    playThemeSound('tick');
    dataIndexRef.current++;
    setCurrentStage(dataIndexRef.current + 1);
    const data = difficulty[dataIndexRef.current];
    const key = dataRef.current.inputs
      ? dataRef.current.inputs[Math.floor(Math.random() * dataRef.current.inputs.length)]
      : 'e';
    const offset = tuning(data).areaSize;
    setSkillCheck((prev) => ({
      ...prev,
      angle: -90 + getRandomAngle(120, 360 - offset),
      difficultyOffset: offset,
      difficulty: data,
      key: key.toLowerCase(),
    }));
  }, [finish]);

  if (!visible) return null;

  const { angle, difficultyOffset, difficulty } = skillCheck;
  const action = padAction(skillCheck);
  const showPad = hints === 'controller';
  const keyName = keyLabel(skillCheck.key);
  const buttonName = action === 'select' ? (symbols === 'playstation' ? 'Cross' : 'A') : 'D-pad ' + action;
  const speed = tuning(difficulty).speedMultiplier;
  return (
    <section className="ox-skill-check">
      <Indicator
        key={currentStage}
        angle={angle}
        offset={difficultyOffset}
        multiplier={speed}
        handleComplete={handleComplete}
        skillCheck={skillCheck}
        padAction={action}
      >
        {(rotation, inWindow) => (
          <div className="ox-skill-check__dial" data-ready={inWindow}>
            <Tuner rotation={rotation} start={angle + 90} width={difficultyOffset} />
            <span
              className="ox-skill-check__key"
              data-pad-action={showPad ? action : undefined}
              data-long={(!showPad && keyName.length > 2) || undefined}
            >
              {hints === 'off' ? (usingPad && active === 'skill' ? buttonName : keyName) :
                showPad ? <PadKey name={action} /> : <Keycap name={skillCheck.key} />}
            </span>
          </div>
        )}
      </Indicator>
      {totalStages > 1 && (
        <div className="ox-skill-check__stages" role="img" aria-label={`Stage ${currentStage} of ${totalStages}`}>
          {totalStages <= 12 ? Array.from({ length: totalStages }, (_, i) => (
            <span key={i} data-stage={i + 1 < currentStage ? 'done' : i + 1 === currentStage ? 'current' : 'next'} />
          )) : `${currentStage} / ${totalStages}`}
        </div>
      )}
      {showPad && (
        <div className="ox-pad-hints" data-for="skill">
          <span><PadKey name="back" /> {locale.ui.cancel || 'Cancel'}</span>
        </div>
      )}
    </section>
  );
};

export default SkillCheck;
