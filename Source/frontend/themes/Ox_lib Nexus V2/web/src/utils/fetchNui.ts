/**
 * Simple wrapper around fetch API tailored for CEF/NUI use. This abstraction
 * can be extended to include AbortController if needed or if the response isn't
 * JSON. Tailor it to your needs.
 *
 * @param eventName - The endpoint eventname to target
 * @param data - Data you wish to send in the NUI Callback
 *
 * @return returnData - A promise for the data sent back by the NuiCallbacks CB argument
 */

import { playThemeSound } from './themeAudio';

const fetch = window.fetch;
// @ts-expect-error
window.fetch = () => {};
// @ts-expect-error
window.XMLHttpRequest = window.fetch;

const playResponseSound = (eventName: string, data?: any) => {
  switch (eventName) {
    case 'radialClick':
    case 'clickContext':
    case 'confirmSelected':
      playThemeSound('select');
      break;
    case 'changeChecked':
    case 'changeIndex':
      playThemeSound('tick');
      break;
    case 'radialBack':
      playThemeSound('back');
      break;
    case 'radialClose':
      window.dispatchEvent(new Event('ox-theme-radial-closed'));
      playThemeSound('close');
      break;
    case 'closeContext':
    case 'closeMenu':
      playThemeSound('close');
      break;
    case 'inputData':
      playThemeSound(data === undefined ? 'cancel' : 'confirm');
      break;
    case 'closeAlert':
      playThemeSound(data === 'confirm' ? 'confirm' : 'cancel');
      break;
  }
};

export async function fetchNui<T = any>(eventName: string, data?: any): Promise<T> {
  playResponseSound(eventName, data);

  if (!(window as any).invokeNative) {
    if ((import.meta.env.DEV || import.meta.env.MODE === 'preview') && eventName === 'inputData') {
      window.dispatchEvent(new CustomEvent('ox-preview-input', { detail: data }));
    }
    if (import.meta.env.DEV || import.meta.env.MODE === 'preview') {
      window.dispatchEvent(new CustomEvent('ox-preview-response', { detail: { eventName, data } }));
    }
    if (eventName === 'radialTransition') return true as T;
    if (eventName === 'getConfig') {
      const query = new URLSearchParams(window.location.search);
      const previewScaleValue = query.get('uiScale') ?? query.get('scale');
      const previewScale = previewScaleValue === null ? Number.NaN : Number(previewScaleValue);
      const previewSounds = query.get('uiSounds');
      const previewSoundVolumeValue = query.get('uiSoundVolume');
      const previewSoundVolume = previewSoundVolumeValue === null ? Number.NaN : Number(previewSoundVolumeValue);
      const previewReducedMotion = query.get('reducedMotion');
      const previewEdition = query.get('edition')?.toLowerCase();
      const previewBranding = query.get('branding');
      const previewBrandOpacityValue = query.get('brandOpacity');
      const previewBrandOpacity = previewBrandOpacityValue === null ? Number.NaN : Number(previewBrandOpacityValue);

      return {
        primaryColor: 'gray',
        primaryShade: 0,
        controllerSymbols: query.get('controllerSymbols'),
        controlHints: query.get('controlHints'),
        radialPosition: query.get('radialPosition'),
        uiScale: Number.isFinite(previewScale) && previewScale > 0 ? previewScale : 1,
        uiSounds: previewSounds === null ? true : !['0', 'false', 'off', 'no'].includes(previewSounds.toLowerCase()),
        uiSoundVolume: Number.isFinite(previewSoundVolume) ? previewSoundVolume : 0.25,
        reducedMotion:
          previewReducedMotion === null
            ? false
            : ['1', 'true', 'on', 'yes'].includes(previewReducedMotion.toLowerCase()),
        brandingEnabled:
          previewEdition === 'unbranded'
            ? false
            : previewBranding === null
            ? true
            : !['0', 'false', 'off', 'no'].includes(previewBranding.toLowerCase()),
        brandName: query.get('brandName') || '',
        brandTagline: query.get('brandTagline') || '',
        brandLogo: query.get('brandLogo') || '',
        brandOpacity: Number.isFinite(previewBrandOpacity) ? previewBrandOpacity : 0.12,
      } as T;
    }

    return {} as T;
  }

  const options = {
    method: 'post',
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
    body: JSON.stringify(data),
  };

  const resourceName = (window as any).GetParentResourceName
    ? (window as any).GetParentResourceName()
    : 'nui-frame-app';

  const resp = await fetch(`https://${resourceName}/${eventName}`, options);
  const respFormatted = await resp.json();

  return respFormatted;
}
