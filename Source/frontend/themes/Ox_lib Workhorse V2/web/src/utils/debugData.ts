import { isEnvBrowser } from './misc';

interface DebugEvent<T = any> {
  action: string;
  data: T;
}

// Switching examples invalidates any delayed events from the previous demo.
let generation = 0;
export const resetDebugQueue = () => { generation += 1; };

/**
 * Emulates dispatching an event using SendNuiMessage in the lua scripts.
 * This is used when developing in browser
 *
 * @param events - The event you want to cover
 * @param timer - How long until it should trigger (ms)
 */
export const debugData = <P>(events: DebugEvent<P>[], timer = 100): void => {
  if (isEnvBrowser()) {
    const queued = generation;
    for (const event of events) {
      setTimeout(() => {
        if (queued !== generation) return;
        window.dispatchEvent(
          new MessageEvent('message', {
            data: {
              action: event.action,
              data: event.data,
            },
          })
        );
      }, timer);
    }
  }
};
