import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme/drs-ui.css';
import './index.css';
import './theme/redline.css';
import App from './App';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
import { isEnvBrowser } from './utils/misc';
import LocaleProvider from './providers/LocaleProvider';
import ConfigProvider from './providers/ConfigProvider';
import ErrorBoundary from './providers/errorBoundary';
import { activeThemeName, activeThemePreset } from './theme/presets';

library.add(fas, far, fab);

document.documentElement.dataset.drsUi = 'ox-lib';
document.documentElement.dataset.oxTheme = activeThemeName;
document.documentElement.style.colorScheme = 'dark';
document.title = `ox_lib · ${activeThemePreset.label} V2`;

if (isEnvBrowser()) {
  const root = document.getElementById('root');

  root!.style.backgroundColor = '#1c2028';
  root!.style.backgroundImage = 'radial-gradient(ellipse at 28% 18%, #363a46, #1b202a 58%, #111318)';
  root!.style.backgroundSize = 'cover';
  root!.style.backgroundRepeat = 'no-repeat';
  root!.style.backgroundPosition = 'center';
}

const root = document.getElementById('root');

createRoot(root!).render(
  <StrictMode>
    <LocaleProvider>
      <ConfigProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ConfigProvider>
    </LocaleProvider>
  </StrictMode>
);
