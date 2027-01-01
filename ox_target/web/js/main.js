import { play, useTones } from './audio.js';
import { themes } from './themes.js';
import { showHints, pressControl, releaseControls } from './controls.js';

const id = name => document.getElementById(name);
const main = document.querySelector('main');
const rail = id('rail');
const viewport = id('options');
let tree;
let list = viewport;
let activeTheme;
let requestedTheme;
let branding = true;
const prompts = id('prompts');
const nui = typeof GetParentResourceName === 'function';
const config = { sounds: true, volume: .25, stabilization: 100, symbols: 'xbox', controlHints: 'auto' };
let rows = [];
let pairs = [];
let firstPair = 0;
let current = 0;
let revision = 0;
let context;
let clearTimer;
let locked = false;
let lastWheel = -Infinity;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

async function callback(name, data) {
  if (!nui) {
    window.parent.postMessage({ callback: name, data }, location.origin);
    return 1;
  }
  const result = await fetch('https://' + GetParentResourceName() + '/' + name, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(data),
  });
  return result.json();
}

function setDevice(device) {
  if (device) main.dataset.device = device;
  if (rows.length) showHints(prompts, config, main.dataset.device, rows.length > 1,
    rows.some(row => row.option.name === 'builtin:goback'));
}

function configure(data) {
  chooseTheme(data.theme);
  main.style.setProperty('--scale', clamp(data.scale ?? 1, .75, 1.25));
  main.classList.toggle('reduced', !!data.reduced);
  config.volume = clamp(data.volume ?? .25, 0, 1);
  config.sounds = data.sounds !== false;
  config.stabilization = clamp(data.stabilization ?? 100, 0, 250);
  config.symbols = data.symbols || 'xbox';
  config.controlHints = data.controlHints || 'auto';
  config.compactHints = data.compactHints === true;
  config.mouseButton = data.mouseButton === 'right' ? 'right' : 'left';
  config.moveLabel = data.moveLabel || 'Move';
  config.selectLabel = data.selectLabel || 'Select';
  config.backLabel = data.backLabel || 'Back';
  config.closeLabel = data.closeLabel || 'Close';
  const mark = id('mark');
  branding = data.branding !== false;
  if (mark) mark.hidden = !branding;
  if (data.title) rail.setAttribute('aria-label', data.title);
  setDevice(data.device);
  reveal();
}

function reveal() {
  if (!tree) {
    const node = list.children[current];
    if (!node || rail.hidden) return;
    const top = node.offsetTop - list.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + node.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = Math.min(top, top + node.offsetHeight - list.clientHeight);
    }
    return;
  }
  const selected = Math.floor(current / 2);
  if (rail.hidden || !pairs[selected]) return;
  const limit = parseFloat(getComputedStyle(viewport).maxHeight);
  if (tree.clientHeight <= limit) {
    firstPair = 0;
    viewport.style.height = '';
    return;
  }

  // Fit whole pairs, including both sides of a row with a wrapped label.
  const height = (first, last) => pairs[first].bottom - pairs[last].top;
  firstPair = Math.min(firstPair, selected);
  while (firstPair < selected && height(firstPair, selected) > limit) firstPair++;
  let last = selected;
  while (last + 1 < pairs.length && height(firstPair, last + 1) <= limit) last++;
  while (firstPair > 0 && height(firstPair - 1, last) <= limit) firstPair--;
  viewport.style.height = height(firstPair, last) + 'px';
  viewport.scrollTop = pairs[last].top;
}

// Draw the whole tree in one stroke, using local offsets so scale and scroll
// don't move the joins. A final unpaired action caps the stem.
function drawBranches() {
  if (!tree || rail.hidden || !rows.length) return;
  const center = tree.clientWidth / 2;
  const bend = parseFloat(getComputedStyle(tree).fontSize);
  let path = '';
  let end;
  pairs = [];
  for (const [index, button] of Array.from(list.children).entries()) {
    const top = button.offsetTop - 3;
    const bottom = button.offsetTop + button.offsetHeight + 3;
    if (index % 2 === 0) pairs.push({ top, bottom });
    else {
      const pair = pairs[pairs.length - 1];
      pair.top = Math.min(top, pair.top);
      pair.bottom = Math.max(bottom, pair.bottom);
    }
    if (button.classList.contains('single')) {
      end = button.offsetTop + button.offsetHeight - 1;
      break;
    }
    const x = index % 2 ? button.offsetLeft + 1 : button.offsetLeft + button.offsetWidth - 1;
    const y = button.offsetTop + button.offsetHeight / 2;
    end = y + bend;
    path += `M${center} ${end} C${center} ${y} ${x} ${end} ${x} ${y}`;
  }
  pairs[0].bottom = tree.clientHeight;
  pairs[pairs.length - 1].top = 0;
  id('branches').setAttribute('d', path + `M${center} ${tree.clientHeight} V${end}`);
}

function relayout() {
  if (document.body.hidden || rail.hidden) return;
  drawBranches();
  reveal();
}
const observer = new ResizeObserver(relayout);
// A font swap can move Classic's joins without changing the tree bounding box.
document.fonts.addEventListener('loadingdone', relayout);

// Keep listeners, live actions, selection and revision tokens across switches.
// Only the current skin is mounted. A late import cannot replace a newer pick.
async function chooseTheme(name) {
  if (!name && requestedTheme) return;
  name = Object.prototype.hasOwnProperty.call(themes, name) ? name : 'modern';
  if (name === requestedTheme) return;
  requestedTheme = name;
  if (name === activeTheme) return;
  let skin;
  try {
    skin = await themes[name]();
  } catch (error) {
    if (name !== requestedTheme) return;
    console.error('Unable to load ox_target skin:', name, error);
    requestedTheme = undefined;
    if (name !== 'modern') return chooseTheme('modern');
    return;
  }
  if (name !== requestedTheme) return;
  observer.disconnect();
  activeTheme = name;
  useTones(skin.tones);
  document.documentElement.dataset.drsUi = name;
  id('theme').textContent = skin.css;
  id('mark')?.remove();
  id('reticle')?.remove();
  // Only packaged reticle artwork, never messages or option strings.
  main.insertAdjacentHTML('afterbegin', skin.marker);
  const mark = id('mark');
  if (mark) mark.hidden = !branding;
  const restoreFocus = viewport.contains(document.activeElement);
  viewport.style.height = '';
  viewport.replaceChildren();
  if (name === 'classic') viewport.append(id('classic-layout').content.cloneNode(true));
  tree = id('tree');
  list = tree ? id('buttons') : viewport;
  firstPair = 0;
  pairs = [];
  list.replaceChildren(...rows.map(buildRow));
  list.children[current]?.classList.add('selected');
  main.hidden = false;
  if (tree) observer.observe(tree);
  if (restoreFocus) list.children[current]?.focus({ preventScroll: true });
  relayout();
}

function highlight(index, device, silent = false) {
  if (!rows.length || rail.inert) return;
  if (device && main.dataset.device !== device) setDevice(device);
  if (index !== current && !silent) play('tick', config);
  list.children[current]?.classList.remove('selected');
  current = index;
  list.children[current].classList.add('selected');
  if (device !== 'mouse') reveal();
}

function reset() {
  clearTimeout(clearTimer);
  releaseControls(prompts);
  main.classList.remove('locked');
  rail.hidden = true;
  rail.inert = false;
  rail.classList.remove('pending');
  rows = [];
  current = 0;
  context = undefined;
  list.replaceChildren();
  locked = false;
}

function leave() {
  // Drop input immediately. Keep only the pixels during a brief raycast miss.
  rail.inert = true;
  rail.classList.add('pending');
  clearTimeout(clearTimer);
  if (config.stabilization) clearTimer = setTimeout(reset, config.stabilization);
  else reset();
}

function collect(data) {
  const items = [];
  function group(type, options, zone = 0) {
    if (!Array.isArray(options)) return;
    options.forEach((option, offset) => {
      if (!option || option.hide) return;
      const key = [type, data.zoneIds?.[zone - 1] ?? zone, option.resource, option.name || option.label];
      items.push({ option, key: JSON.stringify(key), data: [type, offset + 1, zone, data.revision] });
    });
  }
  for (const [type, options] of Object.entries(data.options || {})) group(type, options);
  if (Array.isArray(data.zones)) data.zones.forEach((options, i) => group('zones', options, i + 1));
  return items;
}

function buildRow({ option }, index) {
  const button = document.createElement('button');
  button.className = 'option';
  button.type = 'button';
  // Keep callback and navigation order intact while building from the dot up.
  if (tree) {
    button.style.gridRow = Math.ceil(rows.length / 2) - Math.floor(index / 2);
    if (index % 2 === 0 && index === rows.length - 1) button.classList.add('single');
  }
  const icon = document.createElement('span');
  icon.className = 'icon';
  const glyph = document.createElement('i');
  glyph.className = 'fas fa-fw ' + (option.icon || 'fa-circle-dot');
  icon.append(glyph);
  if (option.iconColor && CSS.supports('color', option.iconColor)) {
    icon.style.setProperty('--icon', option.iconColor);
  }
  const label = document.createElement('span');
  label.textContent = option.label;
  icon.setAttribute('aria-hidden', 'true');
  button.append(icon, label);
  button.addEventListener('pointermove', () => highlight(index, 'mouse'));
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) highlight(index, 'keyboard', true);
  });
  button.addEventListener('click', event => {
    if (event.detail) pressControl(prompts, 'select', 'mouse');
    select(index);
  });
  return button;
}

function render(data) {
  const items = collect(data);
  if (!items.length) return leave();
  clearTimeout(clearTimer);
  const next = JSON.stringify([data.target, data.menu, data.zoneIds]);
  const previous = context === next && rows[current]?.key;
  const index = items.findIndex(row => row.key === previous);
  context = next;
  revision = data.revision;
  locked = false;
  rows = items;
  rail.inert = false;
  rail.classList.remove('pending');
  rail.hidden = false;
  main.classList.add('locked');
  list.replaceChildren(...items.map(buildRow));
  setDevice();
  drawBranches();
  if (index < 0) {
    firstPair = 0;
    if (!tree) list.scrollTop = 0;
  }
  highlight(Math.max(0, index), null, true);
}

async function select(index) {
  if (locked || rail.inert || !rows[index] || document.body.hidden) return;
  locked = true;
  const row = rows[index];
  const token = revision;
  try {
    if (await callback('select', row.data)) {
      play(row.option.name === 'builtin:goback' ? 'back' : 'select', config);
    }
  } catch (error) {
    console.error('Selection callback failed', error);
  } finally {
    if (revision === token) locked = false;
  }
}

function navigate(action, device, held = false) {
  if (document.body.hidden) return;
  if (device && device !== main.dataset.device) setDevice(device);
  if (rows.length && !rail.inert && action !== 'device') {
    pressControl(prompts, action === 'quick' ? 'select' : action, device, held);
  }
  if (action === 'back') {
    const back = rows.findIndex(row => row.option.name === 'builtin:goback');
    if (back >= 0 && !rail.inert) return select(back);
    play('cancel', config);
    return callback('cancel', {});
  }
  if (!rows.length || rail.inert) return;
  switch (action) {
    case 'up':
    case 'down':
      if (document.activeElement?.matches('.option')) document.activeElement.blur();
      highlight((current + (action === 'up' ? -1 : 1) + rows.length) % rows.length, device === 'mouse' ? 'wheel' : device);
      break;
    case 'select': return select(current);
    case 'quick':
      if (rows.length === 1 && !rows[0].option.openMenu) return select(0);
      return callback('cursor', { revision });
  }
}

window.addEventListener('message', ({ data }) => {
  switch (data?.event) {
    case 'suiteTheme': chooseTheme(data.theme); break;
    case 'settings': configure(data); break;
    case 'visible':
      document.body.hidden = !data.state;
      if (!data.state) reset();
      break;
    case 'leftTarget': leave(); break;
    case 'setTarget': if (!document.body.hidden) render(data); break;
    case 'navigate': navigate(data.action, data.device, data.held); break;
    case 'release': releaseControls(prompts, data.action); break;
  }
});
window.addEventListener('keydown', event => {
  const action = { ArrowUp: 'up', ArrowDown: 'down', Enter: 'select', Escape: 'back', Backspace: 'back' }[event.key];
  if (!action) return;
  event.preventDefault();
  if (!event.repeat || action === 'up' || action === 'down') navigate(action, 'keyboard', true);
});
window.addEventListener('keyup', event => {
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') releaseControls(prompts, event.key === 'ArrowUp' ? 'up' : 'down');
});
window.addEventListener('blur', () => releaseControls(prompts));
window.addEventListener('wheel', event => {
  event.preventDefault();
  if (!event.deltaY || performance.now() - lastWheel < 55) return;
  lastWheel = performance.now();
  navigate(event.deltaY < 0 ? 'up' : 'down', 'wheel');
}, { passive: false });
window.addEventListener('resize', relayout);
if (nui) {
  callback('suiteTheme', {}).then(data => {
    if (!requestedTheme) chooseTheme(data?.theme);
  }).catch(() => { /* input.open also supplies the current theme. */ });
}
