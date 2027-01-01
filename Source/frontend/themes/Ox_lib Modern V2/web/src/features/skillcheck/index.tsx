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

const radius = 50;
const circumference = 2 * radius * Math.PI;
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

const difficultyOffsets = {
  easy: 50,
  medium: 40,
  hard: 25,
};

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
    difficultyOffset: 50,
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
    const offset = typeof gameData === 'object' ? gameData.areaSize : difficultyOffsets[gameData];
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
    const offset = typeof data === 'object' ? data.areaSize : difficultyOffsets[data];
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
  const plain = usingPad && active === 'skill' ? buttonName : keyName;
  const longKey = !showPad && (hints === 'off' ? plain : keyName).length > 2;
  const speed =
    typeof difficulty === 'object'
      ? difficulty.speedMultiplier
      : difficulty === 'easy'
      ? 1
      : difficulty === 'medium'
      ? 1.5
      : 1.75;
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
            <svg className="ox-skill-check__ring" viewBox="-64 -64 128 128" aria-hidden="true">
              <circle className="ox-skill-check__track" r={radius} />
              <circle
                className="ox-skill-check__target"
                r={radius}
                transform={`rotate(${angle})`}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - difficultyOffset / 360)}
              />
              {[angle, angle + difficultyOffset].map((edge, index) => (
                <path key={index} className="ox-skill-check__gate" d="M41 0H59" transform={`rotate(${edge})`} />
              ))}
              <g className="ox-skill-check__needle" transform={`rotate(${rotation})`}>
                <path d="M60 -5L60 5L52 2H40L35 0L40 -2H52Z" />
              </g>
            </svg>
            <span
              className="ox-skill-check__key"
              data-pad-action={showPad ? action : undefined}
              data-long={longKey || undefined}
              aria-label={showPad ? buttonName : undefined}
            >
              {hints === 'off' ? plain : showPad ? <PadKey name={action} /> : <Keycap name={skillCheck.key} compact />}
            </span>
          </div>
        )}
      </Indicator>
      <div className="ox-skill-check__caption">
        <span className="ox-skill-check__title">Skill check</span>
        <span className="ox-skill-check__count">
          {currentStage} / {totalStages}
        </span>
      </div>
      {totalStages > 1 && totalStages <= 12 && (
        <div className="ox-skill-check__stages" aria-hidden="true">
          {Array.from({ length: totalStages }, (_, i) => (
            <span key={i} data-stage={i + 1 < currentStage ? 'done' : i + 1 === currentStage ? 'current' : 'next'} />
          ))}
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
