import { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import type { CircleProgressbarProps } from '../../typings';
import { fetchNui } from '../../utils/fetchNui';
import { playThemeSound } from '../../utils/themeAudio';

// Both instruments read the same clock. Keep their lifecycles independent: the
// component preview can show both meters at once.
export function useProgress(action: 'progress' | 'circleProgress') {
  const [job, setJob] = useState<CircleProgressbarProps>();
  const [value, setValue] = useState(0);
  const [visible, setVisible] = useState(false);
  const interval = useRef<number>();
  const deadline = useRef<number>();
  const pending = useRef(false);

  const stop = useCallback(() => {
    window.clearInterval(interval.current);
    window.clearTimeout(deadline.current);
    interval.current = undefined;
    deadline.current = undefined;
  }, []);

  useEffect(() => stop, [stop]);

  useNuiEvent(action, (data: CircleProgressbarProps) => {
    if (pending.current) return;
    const duration = Math.max(0, Number(data.duration) || 0);
    const start = performance.now();
    pending.current = true;
    setJob(data);
    setValue(0);
    setVisible(true);

    interval.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed < duration) setValue((elapsed / duration) * 100);
    }, 50);
    deadline.current = window.setTimeout(() => {
      stop();
      setValue(100);
      playThemeSound('progressComplete');
    }, duration);
  });

  // Commit the completed reading before AnimatePresence retains the last
  // frame for exit. Cancellation instead freezes the unfinished reading.
  useEffect(() => {
    if (value === 100) setVisible(false);
  }, [value]);

  useNuiEvent('progressCancel', () => {
    if (deadline.current === undefined) return;
    stop();
    setVisible(false);
  });

  const complete = () => {
    if (!pending.current) return;
    pending.current = false;
    void fetchNui('progressComplete');
  };

  return { job, value, visible, complete };
}
