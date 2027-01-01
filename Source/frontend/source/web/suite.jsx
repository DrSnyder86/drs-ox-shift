import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { toast } from 'react-hot-toast';
import { library } from '@fortawesome/fontawesome-svg-core';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';
import ConfigProvider from 'core/providers/ConfigProvider';
import LocaleProvider from 'core/providers/LocaleProvider';
import ErrorBoundary from 'core/providers/errorBoundary';
import { fetchNui } from 'core/utils/fetchNui';
import { selectPalette } from 'core/utils/themeAudio';

const themes = new Set(SUITE_THEMES);
const root = createRoot(document.getElementById('root'));
const html = document.documentElement;
const pending = window.suitePending;
const persistent = new Map();
let current, sheet, generation = 0, loading = true, lockSkillChecks = false;

library.add(fas, far, fab);
html.style.colorScheme = 'dark';

function track({ action, data }) {
  if (action === 'textUi' || action === 'textUiHide') {
    persistent.delete('textUiKeys');
    persistent.delete('textUi');
    if (action === 'textUi') persistent.set(action, data);
  }
  if (action === 'textUiKeys' && persistent.has('textUi')) persistent.set(action, data);
  if (action === 'controllerInput' && data?.action) {
    persistent.set(action, { action: data.action === 'keyboard' ? 'keyboard' : 'pad' });
  }
}

function receive(event) {
  const message = event.data;
  if (typeof message?.action !== 'string') return;
  if (message.action === 'suiteTheme') {
    if (themes.has(message.data?.theme)) {
      if (!generation) pending.push(message);
      else activate(message.data.theme);
    }
    return;
  }
  if (loading) {
    event.stopImmediatePropagation();
    pending.push(message);
  } else track(message);
}

function send(message) {
  window.dispatchEvent(new MessageEvent('message', { data: message }));
}

// Keep providers mounted so config, locale and callback ownership remain stable.
// An inactive theme has neither mounted components nor a live stylesheet.
function render(name, App, next) {
  const restore = Array.from(persistent, ([action, data]) => ({ action, data }));
  sheet?.remove();
  sheet = next;
  sheet.media = 'all';
  if (current) toast.remove();
  current = name;
  selectPalette(name);
  html.dataset.oxTheme = name;
  flushSync(() => root.render(
    <LocaleProvider>
      <ConfigProvider>
        <ErrorBoundary key={name}><App lockSkillChecks={lockSkillChecks} /></ErrorBoundary>
      </ConfigProvider>
    </LocaleProvider>
  ));
  loading = false;
  restore.forEach(send);
}

async function activate(name) {
  const version = ++generation;
  loading = true;
  while (name && current !== name && themes.has(name)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.media = 'not all';
    link.href = './' + name + '.css';
    const ready = new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = () => reject(Error('Missing ' + name + ' styles'));
      document.head.append(link);
    });
    const file = './' + name + '.js';
    try {
      const [{ default: App }] = await Promise.all([import(file), ready]);
      if (version !== generation) return link.remove();
      render(name, App, link);
    } catch (error) {
      link.remove();
      if (version !== generation) return;
      console.error('[ox_lib] Could not load ' + name, error);
      const reply = await fetchNui('suiteThemeFailed', { theme: name, fallback: current }).catch(() => null);
      if (version !== generation) return;
      if (reply?.theme === name) break;
      name = reply?.theme;
    }
  }
  if (!current) return;
  loading = false;
  pending.splice(0).forEach(send);
  html.dataset.suiteReady = current;
}

window.removeEventListener('message', window.suiteCapture);
delete window.suiteCapture;
delete window.suitePending;
window.addEventListener('message', receive, true);

async function start() {
  // A resource restart can race Lua callback registration.
  while (!generation) {
    const reply = await fetchNui('suiteTheme').catch(() => null);
    if (generation) return;
    if (reply?.theme === false) return;
    if (themes.has(reply?.theme)) {
      lockSkillChecks = reply.lockSkillChecks === true;
      html.dataset.skillMode = lockSkillChecks ? 'standard' : 'theme';
      let requested;
      for (let i = pending.length - 1; i >= 0; --i) {
        if (pending[i].action !== 'suiteTheme') continue;
        if (!requested && themes.has(pending[i].data?.theme)) requested = pending[i].data.theme;
        pending.splice(i, 1);
      }
      return activate(requested || reply.theme);
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}
start();
