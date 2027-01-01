let tones;
export function useTones(next) { tones = next; }
let context;
let lastTick = -Infinity;

export function play(cue, settings) {
  if (!tones || !settings.sounds || !settings.volume || !window.AudioContext) return;
  if (cue === 'tick' && performance.now() - lastTick < 60) return;
  lastTick = performance.now();
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    for (const [hz, length, level, to, type = 'sine', delay = 0] of tones[cue]) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(hz, start);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0001, level * settings.volume), start + .005);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(start + length);
    }
  } catch {
    // Audio may be unavailable until a browser gesture.
  }
}
