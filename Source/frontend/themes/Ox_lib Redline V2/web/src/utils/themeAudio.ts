import { activeThemeName, OxThemeName } from '../theme/presets';

export type ThemeSoundCue =
  | 'open'
  | 'close'
  | 'tick'
  | 'select'
  | 'back'
  | 'confirm'
  | 'cancel'
  | 'notify'
  | 'success'
  | 'warning'
  | 'error'
  | 'progressStart'
  | 'progressComplete';

interface Tone {
  frequency: number;
  endFrequency?: number;
  offset?: number;
  duration: number;
  gain: number;
  type: OscillatorType;
}

type SoundPalette = Record<ThemeSoundCue, Tone[]>;

const tone = (
  frequency: number,
  duration: number,
  gain: number,
  type: OscillatorType,
  offset = 0,
  endFrequency?: number
): Tone => ({ frequency, duration, gain, type, offset, endFrequency });

const soundPalettes: Record<OxThemeName, SoundPalette> = {
  redline: {
    open: [tone(260, 0.075, 0.11, 'sawtooth', 0, 520)],
    close: [tone(440, 0.065, 0.09, 'square', 0, 210)],
    tick: [tone(760, 0.025, 0.055, 'square')],
    select: [tone(620, 0.045, 0.08, 'square', 0, 920)],
    back: [tone(560, 0.055, 0.075, 'triangle', 0, 300)],
    confirm: [tone(720, 0.045, 0.075, 'square'), tone(1040, 0.055, 0.07, 'square', 0.038)],
    cancel: [tone(230, 0.07, 0.085, 'sawtooth', 0, 145)],
    notify: [tone(540, 0.055, 0.065, 'triangle'), tone(760, 0.055, 0.05, 'triangle', 0.045)],
    success: [tone(660, 0.055, 0.07, 'square'), tone(980, 0.075, 0.065, 'square', 0.048)],
    warning: [tone(370, 0.075, 0.07, 'sawtooth'), tone(310, 0.075, 0.06, 'sawtooth', 0.06)],
    error: [tone(205, 0.09, 0.09, 'square'), tone(145, 0.1, 0.08, 'square', 0.07)],
    progressStart: [tone(220, 0.07, 0.065, 'sawtooth', 0, 520)],
    progressComplete: [
      tone(620, 0.045, 0.065, 'square'),
      tone(900, 0.05, 0.06, 'square', 0.038),
      tone(1180, 0.06, 0.055, 'square', 0.078),
    ],
  },
  ironclad: {
    open: [tone(105, 0.1, 0.14, 'triangle', 0, 76), tone(210, 0.035, 0.055, 'square', 0.015)],
    close: [tone(120, 0.09, 0.12, 'triangle', 0, 68)],
    tick: [tone(155, 0.03, 0.07, 'square')],
    select: [tone(135, 0.055, 0.1, 'square'), tone(72, 0.075, 0.1, 'triangle', 0.015)],
    back: [tone(132, 0.07, 0.095, 'triangle', 0, 82)],
    confirm: [tone(112, 0.07, 0.11, 'triangle'), tone(168, 0.08, 0.095, 'square', 0.05)],
    cancel: [tone(92, 0.12, 0.12, 'sawtooth', 0, 58)],
    notify: [tone(145, 0.06, 0.085, 'triangle'), tone(195, 0.055, 0.065, 'square', 0.04)],
    success: [tone(126, 0.08, 0.105, 'triangle'), tone(190, 0.1, 0.09, 'triangle', 0.06)],
    warning: [tone(118, 0.09, 0.11, 'square'), tone(118, 0.09, 0.095, 'square', 0.105)],
    error: [tone(86, 0.14, 0.13, 'sawtooth', 0, 52)],
    progressStart: [tone(82, 0.12, 0.12, 'triangle', 0, 112), tone(164, 0.04, 0.05, 'square', 0.05)],
    progressComplete: [tone(108, 0.08, 0.11, 'triangle'), tone(162, 0.11, 0.1, 'square', 0.065)],
  },
  heritage: {
    open: [tone(392, 0.12, 0.07, 'sine'), tone(587, 0.16, 0.055, 'sine', 0.065)],
    close: [tone(523, 0.12, 0.06, 'sine'), tone(330, 0.15, 0.05, 'sine', 0.065)],
    tick: [tone(440, 0.045, 0.04, 'sine')],
    select: [tone(440, 0.08, 0.055, 'triangle'), tone(660, 0.11, 0.045, 'sine', 0.055)],
    back: [tone(494, 0.09, 0.05, 'sine'), tone(370, 0.12, 0.045, 'sine', 0.06)],
    confirm: [tone(440, 0.1, 0.055, 'sine'), tone(659, 0.16, 0.05, 'sine', 0.075)],
    cancel: [tone(294, 0.14, 0.06, 'triangle', 0, 220)],
    notify: [tone(494, 0.11, 0.05, 'sine'), tone(659, 0.15, 0.045, 'sine', 0.075)],
    success: [tone(392, 0.1, 0.05, 'sine'), tone(523, 0.13, 0.05, 'sine', 0.07), tone(659, 0.18, 0.045, 'sine', 0.14)],
    warning: [tone(349, 0.13, 0.055, 'triangle'), tone(311, 0.16, 0.05, 'triangle', 0.1)],
    error: [tone(262, 0.16, 0.065, 'triangle', 0, 196)],
    progressStart: [tone(330, 0.13, 0.05, 'sine'), tone(494, 0.16, 0.045, 'sine', 0.08)],
    progressComplete: [
      tone(392, 0.12, 0.05, 'sine'),
      tone(523, 0.16, 0.05, 'sine', 0.08),
      tone(784, 0.2, 0.04, 'sine', 0.16),
    ],
  },
  modern: {
    open: [tone(520, 0.08, 0.045, 'sine', 0, 680), tone(880, 0.055, 0.03, 'triangle', 0.045)],
    close: [tone(640, 0.075, 0.04, 'sine', 0, 420)],
    tick: [tone(980, 0.022, 0.03, 'sine')],
    select: [tone(620, 0.045, 0.045, 'triangle', 0, 780), tone(1020, 0.04, 0.025, 'sine', 0.03)],
    back: [tone(700, 0.06, 0.04, 'sine', 0, 520)],
    confirm: [tone(660, 0.05, 0.04, 'sine'), tone(990, 0.065, 0.035, 'triangle', 0.038)],
    cancel: [tone(420, 0.075, 0.045, 'triangle', 0, 300)],
    notify: [tone(720, 0.06, 0.035, 'sine'), tone(960, 0.07, 0.03, 'sine', 0.045)],
    success: [
      tone(660, 0.05, 0.035, 'sine'),
      tone(880, 0.06, 0.035, 'sine', 0.04),
      tone(1175, 0.075, 0.03, 'triangle', 0.082),
    ],
    warning: [tone(480, 0.065, 0.04, 'triangle'), tone(440, 0.065, 0.035, 'triangle', 0.075)],
    error: [tone(320, 0.085, 0.05, 'triangle', 0, 250)],
    progressStart: [tone(460, 0.065, 0.035, 'sine', 0, 680)],
    progressComplete: [tone(700, 0.05, 0.035, 'sine'), tone(1040, 0.07, 0.03, 'triangle', 0.04)],
  },
  dispatch: {
    open: [tone(740, 0.04, 0.05, 'square'), tone(1110, 0.065, 0.04, 'triangle', 0.035)],
    close: [tone(920, 0.045, 0.045, 'triangle', 0, 540)],
    tick: [tone(1280, 0.018, 0.03, 'square')],
    select: [tone(820, 0.032, 0.05, 'square'), tone(1180, 0.04, 0.035, 'triangle', 0.027)],
    back: [tone(760, 0.045, 0.045, 'triangle', 0, 430)],
    confirm: [tone(680, 0.04, 0.045, 'square'), tone(1020, 0.055, 0.045, 'square', 0.032)],
    cancel: [tone(390, 0.065, 0.055, 'sawtooth', 0, 260)],
    notify: [tone(880, 0.045, 0.04, 'square'), tone(1320, 0.06, 0.035, 'triangle', 0.042)],
    success: [
      tone(620, 0.04, 0.04, 'square'),
      tone(930, 0.05, 0.04, 'square', 0.035),
      tone(1240, 0.065, 0.035, 'triangle', 0.075),
    ],
    warning: [tone(510, 0.07, 0.055, 'square'), tone(510, 0.07, 0.045, 'square', 0.085)],
    error: [tone(330, 0.08, 0.065, 'sawtooth'), tone(220, 0.1, 0.055, 'square', 0.065)],
    progressStart: [tone(560, 0.045, 0.04, 'square'), tone(840, 0.055, 0.035, 'triangle', 0.035)],
    progressComplete: [
      tone(720, 0.04, 0.04, 'square'),
      tone(980, 0.045, 0.04, 'square', 0.032),
      tone(1320, 0.06, 0.035, 'triangle', 0.067),
    ],
  },
  workhorse: {
    open: [tone(118, 0.075, 0.09, 'triangle', 0, 164), tone(236, 0.03, 0.04, 'square', 0.055)],
    close: [tone(166, 0.065, 0.075, 'triangle', 0, 104)],
    tick: [tone(192, 0.024, 0.05, 'square')],
    select: [tone(148, 0.045, 0.075, 'square'), tone(296, 0.038, 0.04, 'triangle', 0.036)],
    back: [tone(184, 0.06, 0.065, 'triangle', 0, 118)],
    confirm: [tone(142, 0.05, 0.075, 'square'), tone(284, 0.065, 0.055, 'triangle', 0.044)],
    cancel: [tone(126, 0.09, 0.085, 'sawtooth', 0, 74)],
    notify: [tone(176, 0.045, 0.065, 'square'), tone(352, 0.055, 0.045, 'triangle', 0.042)],
    success: [tone(146, 0.055, 0.07, 'triangle'), tone(220, 0.07, 0.06, 'square', 0.048)],
    warning: [tone(214, 0.065, 0.075, 'square'), tone(214, 0.065, 0.06, 'square', 0.082)],
    error: [tone(108, 0.11, 0.095, 'sawtooth', 0, 62)],
    progressStart: [tone(92, 0.09, 0.08, 'triangle', 0, 138), tone(276, 0.035, 0.035, 'square', 0.06)],
    progressComplete: [
      tone(126, 0.055, 0.075, 'square'),
      tone(190, 0.07, 0.065, 'triangle', 0.048),
      tone(286, 0.06, 0.045, 'square', 0.1),
    ],
  },
  nexus: {
    open: [tone(430, 0.075, 0.045, 'sine', 0, 680), tone(960, 0.055, 0.026, 'triangle', 0.052)],
    close: [tone(720, 0.065, 0.038, 'sine', 0, 410), tone(310, 0.05, 0.024, 'triangle', 0.045)],
    tick: [tone(1040, 0.02, 0.026, 'sine')],
    select: [tone(560, 0.04, 0.04, 'sine', 0, 760), tone(1120, 0.035, 0.022, 'triangle', 0.032)],
    back: [tone(680, 0.055, 0.035, 'sine', 0, 460)],
    confirm: [tone(620, 0.05, 0.038, 'sine'), tone(930, 0.065, 0.032, 'sine', 0.04)],
    cancel: [tone(390, 0.075, 0.042, 'triangle', 0, 270)],
    notify: [tone(740, 0.055, 0.033, 'sine'), tone(1110, 0.07, 0.028, 'sine', 0.045)],
    success: [
      tone(590, 0.05, 0.034, 'sine'),
      tone(820, 0.06, 0.032, 'sine', 0.04),
      tone(1180, 0.08, 0.026, 'triangle', 0.085),
    ],
    warning: [tone(470, 0.07, 0.04, 'triangle'), tone(420, 0.075, 0.034, 'triangle', 0.078)],
    error: [tone(340, 0.085, 0.05, 'triangle', 0, 235), tone(190, 0.08, 0.032, 'sine', 0.062)],
    progressStart: [tone(360, 0.07, 0.032, 'sine', 0, 650), tone(980, 0.04, 0.02, 'triangle', 0.052)],
    progressComplete: [
      tone(620, 0.045, 0.034, 'sine'),
      tone(880, 0.055, 0.03, 'sine', 0.038),
      tone(1240, 0.07, 0.025, 'triangle', 0.078),
    ],
  },
};

const shiftSounds = {
  gearShift: [tone(1420, 0.018, 0.06, 'square', 0, 620), tone(178, 0.08, 0.14, 'triangle', 0.012, 86)],
  perfectShift: [
    tone(1760, 0.022, 0.06, 'square', 0, 790),
    tone(220, 0.078, 0.13, 'triangle', 0.01, 104),
    tone(1175, 0.085, 0.055, 'sine', 0.038, 1397),
  ],
};
type SoundCue = ThemeSoundCue | keyof typeof shiftSounds;

let enabled = false;
let volume = 0.22;
let audioContext: AudioContext | null = null;
let lastPlayedAt = 0;
let lastCue: SoundCue | null = null;

const getAudioContext = () => {
  if (audioContext) return audioContext;

  const AudioContextConstructor =
    window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextConstructor) return null;

  try {
    audioContext = new AudioContextConstructor();
    return audioContext;
  } catch {
    return null;
  }
};

export const configureThemeAudio = (settings: { enabled: boolean; volume: number }) => {
  enabled = settings.enabled;
  volume = Math.min(1, Math.max(0, settings.volume));
};

export const unlockThemeAudio = async (): Promise<boolean> => {
  if (!enabled) return false;
  const context = getAudioContext();
  if (!context) return false;

  if (context.state === 'suspended') {
    try {
      await context.resume();
    } catch {
      return false;
    }
  }

  return context.state === 'running';
};

export const playThemeSound = (cue: SoundCue) => {
  if (!enabled || volume <= 0) return;

  const context = getAudioContext();
  if (!context) return;
  if (context.state !== 'running') {
    if (context.state === 'suspended') void context.resume().catch(() => undefined);
    return;
  }

  const nowMs = performance.now();
  const throttleWindow = cue === 'tick' ? 28 : cue === 'notify' ? 90 : 38;
  const elapsed = nowMs - lastPlayedAt;
  if (elapsed < throttleWindow || (lastCue === cue && elapsed < throttleWindow * 1.5)) return;
  lastPlayedAt = nowMs;
  lastCue = cue;

  try {
    const startAt = context.currentTime + 0.008;
    const tones =
      cue === 'gearShift' || cue === 'perfectShift' ? shiftSounds[cue] : soundPalettes[activeThemeName][cue];
    tones.forEach((item) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const toneStart = startAt + (item.offset || 0);
      const toneEnd = toneStart + item.duration;
      const attackEnd = toneStart + Math.min(0.012, item.duration * 0.22);
      const peak = Math.max(0.0001, volume * item.gain);

      oscillator.type = item.type;
      oscillator.frequency.setValueAtTime(item.frequency, toneStart);
      if (item.endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, item.endFrequency), toneEnd);
      }

      envelope.gain.setValueAtTime(0.0001, toneStart);
      envelope.gain.exponentialRampToValueAtTime(peak, attackEnd);
      envelope.gain.exponentialRampToValueAtTime(0.0001, toneEnd);

      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(toneStart);
      oscillator.stop(toneEnd + 0.01);
      oscillator.addEventListener('ended', () => {
        oscillator.disconnect();
        envelope.disconnect();
      });
    });
  } catch {
    // Audio feedback must never interrupt a NUI action or gameplay callback.
  }
};

export const disposeThemeAudio = () => {
  if (!audioContext) return;
  void audioContext.close().catch(() => undefined);
  audioContext = null;
};
