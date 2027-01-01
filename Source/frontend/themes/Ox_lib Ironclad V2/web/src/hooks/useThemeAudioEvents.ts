import { useEffect } from 'react';
import { playThemeSound, unlockThemeAudio } from '../utils/themeAudio';

interface NuiAudioMessage {
  action?: string;
  data?: any;
}

export const useThemeAudioEvents = () => {
  useEffect(() => {
    let radialVisible = false;
    let textUiVisible = false;
    let radialCloseTimer: number | null = null;

    const unlock = () => void unlockThemeAudio();
    const closeRadialState = () => {
      if (radialCloseTimer !== null) window.clearTimeout(radialCloseTimer);
      radialCloseTimer = null;
      radialVisible = false;
    };

    const handleMessage = (event: MessageEvent<NuiAudioMessage>) => {
      const { action, data } = event.data || {};
      if (!action) return;

      switch (action) {
        case 'openDialog':
        case 'sendAlert':
        case 'showContext':
        case 'setMenu':
        case 'startSkillCheck':
          playThemeSound('open');
          return;
        case 'openRadialMenu':
          if (data === false) {
            if (radialCloseTimer !== null) window.clearTimeout(radialCloseTimer);
            radialCloseTimer = window.setTimeout(() => {
              radialVisible = false;
              radialCloseTimer = null;
            }, 180);
          } else {
            if (radialCloseTimer !== null) {
              window.clearTimeout(radialCloseTimer);
              radialCloseTimer = null;
            }
            if (!radialVisible) playThemeSound('open');
            radialVisible = true;
          }
          return;
        case 'textUi':
          if (!textUiVisible) playThemeSound('open');
          textUiVisible = true;
          return;
        case 'textUiHide':
          textUiVisible = false;
          return;
        case 'progress':
        case 'circleProgress':
          playThemeSound('progressStart');
          return;
        case 'progressCancel':
          playThemeSound('cancel');
          return;
      }
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('message', handleMessage);
    window.addEventListener('ox-theme-radial-closed', closeRadialState);

    return () => {
      if (radialCloseTimer !== null) window.clearTimeout(radialCloseTimer);
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('ox-theme-radial-closed', closeRadialState);
    };
  }, []);
};
