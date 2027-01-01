import { Keycap, keyLabel } from '../../components/Keycap';
import { useEffect, useRef } from 'react';
import { PadKey } from '../../components/PadHints';
import { useController, useControlHints, useControllerState } from '../../hooks/useController';
import { useLocales } from '../../providers/LocaleProvider';

type StageInput = { inputs?: string[]; expected: string };
export type Attempt = React.MutableRefObject<((time: number, matches: boolean) => void) | undefined>;

const directions = ['up', 'right', 'down', 'left'] as const;
const movementKeys = ['w', 'd', 's', 'a'];
const directionFor = (key: string) =>
  directions.find((dir, i) => key === movementKeys[i] || key === 'arrow' + dir);

function padAction({ inputs, expected }: StageInput) {
  if (!inputs || inputs.length < 2) return 'select';
  const mapped = inputs.map(directionFor);
  const index = inputs.indexOf(expected);
  // Use list order for custom bindings so partial WASD matches don't alias prompts.
  if (!mapped.includes(undefined) && new Set(mapped).size === inputs.length) return mapped[index]!;
  return directions[index % directions.length];
}

// Preserve physical letter and digit matching on non-Latin keyboard layouts.
function readKey({ code, key }: KeyboardEvent) {
  if (key.charCodeAt(0) >= 880 && /^(Key[A-Z]|Digit[0-9])$/.test(code)) return code.slice(-1).toLowerCase();
  return key.toLowerCase();
}

export function useSkillInput(stage: StageInput | null, running: boolean, cancel: () => void) {
  const { locale } = useLocales();
  const hints = useControlHints();
  const { active, usingPad, symbols } = useControllerState();
  const action = stage ? padAction(stage) : 'select';
  // The instrument owns the clock. Switching devices never restarts the stage.
  const attempt = useRef<(time: number, matches: boolean) => void>();
  useController('skill', running, ({ action: pressed }) => {
    if (pressed === 'back') return cancel();
    if (pressed !== action && pressed !== 'select') return;
    attempt.current?.(performance.now(), pressed === action);
  });

  useEffect(() => {
    if (!stage || !running || active !== 'skill') return;
    const press = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || !attempt.current) return;
      const key = readKey(event);
      if (stage.inputs && !stage.inputs.includes(key)) return;
      event.preventDefault();
      attempt.current(event.timeStamp, key === stage.expected);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [active, running, stage]);

  const showPad = hints === 'controller';
  const keyName = stage ? keyLabel(stage.expected) : '';
  const buttonName = action === 'select' ? (symbols === 'playstation' ? 'Cross' : 'A') : 'D-pad ' + action;
  const plain = usingPad && (active === 'skill' || (!running && !active)) ? buttonName : keyName;
  const longKey = !showPad && (hints === 'off' ? plain : keyName).length > 2;
  const prompt = (
    <span
      className="ox-skill-check__key"
      data-pad-action={showPad ? action : undefined}
      data-keycap={hints === 'keyboard' || undefined}
      data-long={longKey || undefined}
      aria-label={showPad ? buttonName : undefined}
    >
      {hints === 'off' ? plain : showPad ? <PadKey name={action} /> : <Keycap name={stage?.expected ?? ''} compact />}
    </span>
  );
  const cancelHint = showPad && running && (
    <div className="ox-pad-hints" data-for="skill">
      <span><PadKey name="back" /> {locale.ui.cancel || 'Cancel'}</span>
    </div>
  );

  return { attempt, prompt, cancelHint, longKey, showPad };
}
