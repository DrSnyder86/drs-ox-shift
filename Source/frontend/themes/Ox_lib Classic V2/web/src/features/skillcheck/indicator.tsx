import { useCallback, useEffect, useRef, useState } from 'react';
import { useController, useControllerState } from '../../hooks/useController';
import type { SkillCheckProps } from '../../typings';

interface Props {
  angle: number;
  offset: number;
  multiplier: number;
  skillCheck: SkillCheckProps;
  children: (rotation: number, inWindow: boolean) => React.ReactElement;
  padAction: 'up' | 'right' | 'down' | 'left' | 'select';
  handleComplete: (success: boolean, cancelled?: boolean) => void;
}

const BASE_DURATION_MS = 2000;

const Indicator: React.FC<Props> = ({ angle, offset, multiplier, handleComplete, skillCheck, padAction, children }) => {
  const [indicatorAngle, setIndicatorAngle] = useState(-90);
  const { active } = useControllerState();

  const rafIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const stopAnimation = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  };

  const animate = useCallback(
    (time: number) => {
      if (completedRef.current) return;

      if (startTimeRef.current === null) {
        startTimeRef.current = time;
      }

      const elapsed = time - startTimeRef.current;

      const speed = Math.max(multiplier || 0, 0.0001);
      const duration = BASE_DURATION_MS / speed;

      const progress = Math.min(elapsed / duration, 1);
      const newAngle = -90 + progress * 360;

      setIndicatorAngle(newAngle);

      if (newAngle + 90 >= 360) {
        completedRef.current = true;
        stopAnimation();
        handleComplete(false);
        return;
      }

      rafIdRef.current = requestAnimationFrame(animate);
    },
    [multiplier, handleComplete]
  );

  useEffect(() => {
    setIndicatorAngle(-90);
    startTimeRef.current = null;
    completedRef.current = false;

    rafIdRef.current = requestAnimationFrame(animate);

    return () => {
      stopAnimation();
      startTimeRef.current = null;
      completedRef.current = true;
    };
  }, [skillCheck, animate]);

  // One boundary test for both the visible key cue and the actual hit.
  const inWindow = indicatorAngle >= angle && indicatorAngle <= angle + offset;

  const attempt = useCallback((matches: boolean, cancelled = false) => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopAnimation();
    handleComplete(matches && inWindow, cancelled);
  }, [handleComplete, inWindow]);

  useController('skill', true, ({ action }) => {
    if (action === 'back') return attempt(false, true);
    // D-pad navigation is not a submission unless the dial asks for that direction.
    if (action !== padAction && action !== 'select') return;
    attempt(action === padAction);
  });

  useEffect(() => {
    if (active !== 'skill') return;
    const keyHandler = (event: KeyboardEvent) => {
      if (event.repeat) return;
      // Preserve physical letter/number bindings on non-Latin keyboard layouts.
      const key = (event.key.charCodeAt(0) >= 880 && /^(Key.|Digit.)$/.test(event.code)
        ? event.code.slice(-1)
        : event.key).toLowerCase();
      if (skillCheck.keys && !skillCheck.keys.includes(key)) return;
      event.preventDefault();
      attempt(key === skillCheck.key);
    };
    window.addEventListener('keydown', keyHandler);
    return () => window.removeEventListener('keydown', keyHandler);
  }, [active, attempt, skillCheck]);

  return children(indicatorAngle, inWindow);
};

export default Indicator;
