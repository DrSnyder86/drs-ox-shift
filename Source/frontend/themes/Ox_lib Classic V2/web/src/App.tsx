import { ControllerProvider } from './hooks/useController';
import Notifications from './features/notifications/NotificationWrapper';
import CircleProgressbar from './features/progress/CircleProgressbar';
import Progressbar from './features/progress/Progressbar';
import './features/progress/feedback.css';
import TextUI from './features/textui/TextUI';
import InputDialog from './features/dialog/InputDialog';
import ContextMenu from './features/menu/context/ContextMenu';
import { useNuiEvent } from './hooks/useNuiEvent';
import { setClipboard } from './utils/setClipboard';
import { fetchNui } from './utils/fetchNui';
import AlertDialog from './features/dialog/AlertDialog';
import ListMenu from './features/menu/list';
import { isEnvBrowser } from './utils/misc';
import SkillCheck from './features/skillcheck';
import RadialMenu from './features/menu/radial';
import { theme } from './theme';
import { MantineProvider } from '@mantine/core';
import { useConfig } from './providers/ConfigProvider';
import { lazy, Suspense, useEffect } from 'react';
import { useThemeAudioEvents } from './hooks/useThemeAudioEvents';

const Dev = import.meta.env.DEV || import.meta.env.MODE === 'preview' ? lazy(() => import('./features/dev')) : null;

const App: React.FC = () => {
  const { config } = useConfig();
  useThemeAudioEvents();

  useNuiEvent('setClipboard', (data: string) => {
    setClipboard(data);
  });

  useEffect(() => {
    fetchNui('init');
  }, []);

  return (
    <MantineProvider
      withNormalizeCSS
      withGlobalStyles
      theme={{ ...theme, primaryColor: config.primaryColor, primaryShade: config.primaryShade }}
    >
      <ControllerProvider>
        <div className="ox-feedback-layer">
          <Notifications />
          <div className="ox-feedback-stack">
            <TextUI />
            <Progressbar />
            <CircleProgressbar />
          </div>
        </div>
        <InputDialog />
        <AlertDialog />
        <ContextMenu />
        <ListMenu />
        <RadialMenu />
        <SkillCheck />
        {Dev && isEnvBrowser() && (
          <Suspense fallback={null}>
            <Dev />
          </Suspense>
        )}
      </ControllerProvider>
    </MantineProvider>
  );
};

export default App;
