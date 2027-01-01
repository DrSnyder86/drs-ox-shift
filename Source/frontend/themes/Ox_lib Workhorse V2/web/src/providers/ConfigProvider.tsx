import { Context, createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';
import { MantineColor } from '@mantine/core';
import { useNuiEvent } from '../hooks/useNuiEvent';
import { fetchNui } from '../utils/fetchNui';
import { configureThemeAudio } from '../utils/themeAudio';

export const MIN_UI_SCALE = 0.75;
export const MAX_UI_SCALE = 1.25;
export const DEFAULT_UI_SCALE = 1;
export const DEFAULT_UI_SOUND_VOLUME = 0.25;
export const DEFAULT_BRAND_OPACITY = 0.12;
export const MAX_BRAND_OPACITY = 0.35;

const brandingBuildSetting = import.meta.env.VITE_OX_BRANDING?.toLowerCase();
export const BRANDING_BUILD_ENABLED =
  import.meta.env.DEV || !['0', 'false', 'off', 'disabled'].includes(brandingBuildSetting || '');

export type OxEditionName = 'branded' | 'unbranded';

const previewQuery =
  typeof window !== 'undefined' && !(window as any).invokeNative
    ? new URLSearchParams(window.location.search)
    : undefined;
const requestedPreviewEdition = previewQuery?.get('edition')?.toLowerCase();

export const activeEditionName: OxEditionName =
  BRANDING_BUILD_ENABLED && requestedPreviewEdition !== 'unbranded' ? 'branded' : 'unbranded';
export const BRANDING_EDITION_ENABLED = BRANDING_BUILD_ENABLED && activeEditionName === 'branded';

export interface Config {
  primaryColor: MantineColor;
  primaryShade: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  uiScale: number;
  radialPosition: 'left' | 'center' | 'right';
  uiSounds: boolean;
  uiSoundVolume: number;
  reducedMotion: boolean;
  controlHints: 'auto' | 'mouse' | 'keyboard' | 'both' | 'controller' | 'off';
  controllerSymbols: 'xbox' | 'playstation' | 'off';
  brandingEnabled: boolean;
  brandName: string;
  brandTagline: string;
  brandLogo: string;
  brandOpacity: number;
}

interface ConfigCtxValue {
  config: Config;
  setConfig: (update: ConfigUpdate) => void;
}

type ConfigUpdate = Config | ((current: Config) => Config);

const ConfigCtx = createContext<ConfigCtxValue | null>(null);

export const clampUiScale = (value: unknown): number => {
  if (value === null || value === undefined || value === '') return DEFAULT_UI_SCALE;

  const numericValue = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(numericValue)) return DEFAULT_UI_SCALE;

  return Math.round(Math.min(MAX_UI_SCALE, Math.max(MIN_UI_SCALE, numericValue)) * 100) / 100;
};

export const clampUiSoundVolume = (value: unknown): number => {
  if (value === null || value === undefined || value === '') return DEFAULT_UI_SOUND_VOLUME;

  const numericValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numericValue)) return DEFAULT_UI_SOUND_VOLUME;

  return Math.round(Math.min(1, Math.max(0, numericValue)) * 100) / 100;
};

export const clampBrandOpacity = (value: unknown): number => {
  if (value === null || value === undefined || value === '') return DEFAULT_BRAND_OPACITY;

  const numericValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numericValue)) return DEFAULT_BRAND_OPACITY;

  return Math.round(Math.min(MAX_BRAND_OPACITY, Math.max(0, numericValue)) * 100) / 100;
};

const normalizeSoundToggle = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') return !['0', 'false', 'off', 'no'].includes(value.toLowerCase());
  return true;
};

const normalizeReducedMotionToggle = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') return ['1', 'true', 'on', 'yes'].includes(value.toLowerCase());
  return false;
};

const normalizeBrandingToggle = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') return !['0', 'false', 'off', 'no'].includes(value.toLowerCase());
  return true;
};

const normalizeBrandText = (value: unknown, maxLength: number): string =>
  typeof value === 'string' ? value.slice(0, maxLength) : '';

const normalizeConfig = (config?: Partial<Config>): Config => ({
  primaryColor: config?.primaryColor || 'gray',
  primaryShade:
    typeof config?.primaryShade === 'number' && config.primaryShade >= 0 && config.primaryShade <= 9
      ? config.primaryShade
      : 0,
  uiScale: clampUiScale(config?.uiScale),
  radialPosition: config?.radialPosition === 'left' || config?.radialPosition === 'center' ? config.radialPosition : 'right',
  uiSounds: normalizeSoundToggle(config?.uiSounds),
  uiSoundVolume: clampUiSoundVolume(config?.uiSoundVolume),
  reducedMotion: normalizeReducedMotionToggle(config?.reducedMotion),
  controlHints: config?.controlHints === 'mouse' || config?.controlHints === 'both' ||
    config?.controlHints === 'keyboard' || config?.controlHints === 'controller' || config?.controlHints === 'off'
    ? config.controlHints : 'auto',
  controllerSymbols: config?.controllerSymbols === 'playstation' || config?.controllerSymbols === 'off'
    ? config.controllerSymbols : 'xbox',
  brandingEnabled: BRANDING_EDITION_ENABLED && normalizeBrandingToggle(config?.brandingEnabled),
  brandName: normalizeBrandText(config?.brandName, 48),
  brandTagline: normalizeBrandText(config?.brandTagline, 80),
  brandLogo: normalizeBrandText(config?.brandLogo, 512),
  brandOpacity: clampBrandOpacity(config?.brandOpacity),
});

const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfigState] = useState<Config>(() => normalizeConfig());
  const [configReady, setConfigReady] = useState(false);

  const setConfig = (update: ConfigUpdate) =>
    setConfigState((current) => normalizeConfig(typeof update === 'function' ? update(current) : update));

  useNuiEvent<Partial<Config>>('updateConfig', (data) => {
    if (!data || typeof data !== 'object') return;
    setConfigState((current) => normalizeConfig({ ...current, ...data }));
  });

  useEffect(() => {
    fetchNui<Partial<Config>>('getConfig')
      .then((data) => setConfigState(normalizeConfig(data)))
      .catch(() => undefined)
      .then(() => setConfigReady(true));
  }, []);

  useEffect(() => {
    if (!configReady) return;
    configureThemeAudio({ enabled: config.uiSounds, volume: config.uiSoundVolume });
  }, [configReady, config.uiSounds, config.uiSoundVolume]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    root.style.setProperty('--ox-ui-scale', config.uiScale.toString());
    root.style.setProperty('--ox-ui-viewport-width', `${100 / config.uiScale}vw`);
    root.style.setProperty('--ox-ui-viewport-height', `${100 / config.uiScale}vh`);
    root.dataset.oxUiScale = config.uiScale.toFixed(2);

    if (config.uiScale === DEFAULT_UI_SCALE) delete root.dataset.oxUiScaled;
    else root.dataset.oxUiScaled = 'true';
  }, [config.uiScale]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (config.reducedMotion) root.dataset.oxReducedMotion = 'true';
    else delete root.dataset.oxReducedMotion;
  }, [config.reducedMotion]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    root.dataset.oxEdition = activeEditionName;

    if (!BRANDING_EDITION_ENABLED) {
      root.style.removeProperty('--ox-brand-opacity');
      delete root.dataset.oxBranding;
      return;
    }

    root.style.setProperty('--ox-brand-opacity', config.brandOpacity.toString());
    root.dataset.oxBranding = config.brandingEnabled ? 'enabled' : 'disabled';
  }, [config.brandingEnabled, config.brandOpacity]);

  return <ConfigCtx.Provider value={{ config, setConfig }}>{children}</ConfigCtx.Provider>;
};

export default ConfigProvider;

export const useConfig = () => useContext<ConfigCtxValue>(ConfigCtx as Context<ConfigCtxValue>);
