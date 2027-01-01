import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useConfig } from '../providers/ConfigProvider';
import { useNuiEvent } from './useNuiEvent';

export type PadAction = 'up' | 'right' | 'down' | 'left' | 'select' | 'back' | 'prev' | 'next' | 'stick';
export type PadMessage = { action: PadAction | 'keyboard' | 'pad'; x?: number; y?: number };
type Handler = (input: { action: PadAction; x: number; y: number }) => void;

// One owner per button, even when progress is running under a menu.
const priority = ['input', 'skill', 'alert', 'radial', 'context', 'list', 'circle', 'bar'] as const;
type Owner = typeof priority[number];
type Device = 'keyboard' | 'controller';
type PadContext = {
  active?: Owner;
  usingPad: boolean;
  symbols: 'xbox' | 'playstation';
  register: (owner: Owner, handle: Handler) => () => void;
};
const ControllerContext = createContext<PadContext | null>(null);
export const useControllerState = () => useContext(ControllerContext)!;

// Changing the displayed legend must not change the real input device or focus.
export function useControlHints(supportsMouse = false): Device | 'off' {
  const { config: { controlHints, controllerSymbols } } = useConfig();
  const { usingPad } = useControllerState();
  if (controlHints === 'off') return 'off';
  // Never advertise mouse clicks for a keyboard-only binding or minigame.
  if (controlHints === 'mouse') return supportsMouse ? 'keyboard' : 'off';
  if (controlHints === 'both' || controllerSymbols === 'off') return 'keyboard';
  return controlHints === 'auto' ? (usingPad ? 'controller' : 'keyboard') : controlHints;
}

export const ControllerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config: { controllerSymbols } } = useConfig();
  const handlers = useRef(new Map<Owner, Handler>());
  const [active, setActive] = useState<Owner>();
  const [device, setDevice] = useState<Device>('keyboard');
  // Cursor ownership outlives a menu. In the preview, moving to the virtual pad
  // can reveal the pointer without changing which controls are being tested.
  const [hidePointer, setHidePointer] = useState(false);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute('data-ox-hide-pointer', hidePointer);
    return () => root.removeAttribute('data-ox-hide-pointer');
  }, [hidePointer]);
  const register = useMemo(() => {
    const update = () => setActive(priority.find((name) => handlers.current.has(name)));
    return (name: Owner, handle: Handler) => {
      handlers.current.set(name, handle);
      update();
      return () => {
        handlers.current.delete(name);
        update();
      };
    };
  }, []);

  useNuiEvent<PadMessage>('controllerInput', (data) => {
    if (!data) return;
    if (data.action === 'keyboard') {
      setHidePointer(false);
      setDevice('keyboard');
      return;
    }
    if (controllerSymbols === 'off') return;
    setHidePointer(true);
    setDevice('controller');
    if (data.action === 'pad' || !active || !document.hasFocus()) return;
    handlers.current.get(active)?.({ action: data.action, x: data.x ?? 0, y: data.y ?? 0 });
  });

  useEffect(() => {
    if (controllerSymbols === 'off') {
      setHidePointer(false);
      setDevice('keyboard');
    }
  }, [controllerSymbols]);

  useEffect(() => {
    let x: number | undefined;
    let y: number | undefined;
    const onKey = (event: KeyboardEvent) => {
      setHidePointer(false);
      if (event.target instanceof Element && event.target.closest('.ox-pad-test')) return;
      setDevice('keyboard');
    };
    const onPointer = (event: PointerEvent | WheelEvent) => {
      if (!event.isTrusted || ('pointerType' in event && event.pointerType !== 'mouse')) return;
      // Layout and keyboard focus changes can re-hit-test a stationary pointer.
      const moved = x === undefined ? !!(event.movementX || event.movementY)
        : event.clientX !== x || event.clientY !== y;
      x = event.clientX;
      y = event.clientY;
      if (event.type === 'pointermove' && !moved) return;
      setHidePointer(false);
      if (import.meta.env.DEV || import.meta.env.MODE === 'preview') {
        const target = event.target;
        if (!(target instanceof Element) || target.closest('.ox-pad-test, .ox-dev-shell, .ox-dev-launcher')) return;
        // Travelling to the virtual pad must not collapse it.
        if (event.type === 'pointermove' && document.querySelector('.ox-pad-test')) return;
      }
      setDevice('keyboard');
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('pointermove', onPointer, true);
    window.addEventListener('wheel', onPointer, { capture: true, passive: true });
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('pointermove', onPointer, true);
      window.removeEventListener('wheel', onPointer, true);
    };
  }, []);

  const value = useMemo<PadContext>(() => ({
    active, register, usingPad: device === 'controller' && controllerSymbols !== 'off',
    symbols: controllerSymbols === 'playstation' ? 'playstation' : 'xbox',
  }), [active, register, device, controllerSymbols]);

  return <ControllerContext.Provider value={value}>{children}</ControllerContext.Provider>;
};

export function useController(owner: Owner, visible: boolean, handler: Handler) {
  const { register, active, symbols, usingPad } = useControllerState();
  const latest = useRef(handler);
  useLayoutEffect(() => { latest.current = handler; });
  useLayoutEffect(() => {
    if (visible) return register(owner, (input) => latest.current(input));
  }, [owner, visible, register]);
  return { active, symbols, usingPad: usingPad && active === owner };
}

