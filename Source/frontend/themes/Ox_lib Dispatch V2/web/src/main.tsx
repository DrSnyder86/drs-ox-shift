import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme/drs-ui.css';
import './index.css';
import './theme/dispatch.css';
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

  root!.style.backgroundColor = '#263548';
  root!.style.backgroundImage =
    'radial-gradient(circle at 52% 22%, rgba(107, 147, 181, 0.24), transparent 36%), linear-gradient(145deg, #324860, #172232 72%)';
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
