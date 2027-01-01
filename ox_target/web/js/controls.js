// Classic ox_lib's Keycap, MouseKey and PadKey, shared by the HUD and preview.
const arrows = { up: 0, down: 180 };
const padLabels = { up: 'D-pad up', down: 'D-pad down', move: 'D-pad up and down', select: 'A', back: 'B' };
let mouseId = 0;

function svg(viewBox, artwork) {
  const root = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  root.setAttribute('viewBox', viewBox);
  root.setAttribute('aria-hidden', 'true');
  // Only static control artwork goes here. Action labels use textContent.
  root.innerHTML = artwork;
  return root;
}

export function keycap(key, compact = false) {
  const cap = document.createElement('kbd');
  cap.className = 'ox-keycap';
  cap.dataset.key = key;
  const face = document.createElement('span');
  if (key in arrows) {
    face.append(svg('0 0 16 16', `<path d="M8 14V2M3 7l5-5 5 5" transform="rotate(${arrows[key]} 8 8)"/>`));
  } else if (compact && key === 'Enter') {
    face.append(svg('0 0 16 16', '<path d="M14 3v6H2m4-4L2 9l4 4"/>'));
  } else if (key === 'Backspace') {
    face.append(svg('0 0 24 18', '<path d="M8 2h14v14H8L2 9zM11 6l6 6m0-6-6 6"/>'));
  } else face.textContent = key;
  if (face.firstElementChild) {
    const icon = face.firstElementChild;
    icon.removeAttribute('aria-hidden');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', key in arrows ? 'Arrow ' + key : key);
  }
  cap.append(face);
  return cap;
}

export function padKey(key, symbols) {
  const ps = symbols === 'playstation';
  const cap = document.createElement('kbd');
  cap.className = 'ox-pad-key';
  cap.dataset.key = key;
  cap.toggleAttribute('data-ps', ps);
  cap.setAttribute('role', 'img');
  cap.setAttribute('aria-label', (ps && {select: 'Cross', back: 'Circle'}[key]) || padLabels[key]);
  let mark;
  if (key === 'select') {
    mark = ps ? '<path d="M6 6 18 18M6 18 18 6"/>' :
      '<path d="M6 18.5 11.4 5.5H12.6L18 18.5M8.1 14h7.8"/>';
  } else if (key === 'back') {
    mark = ps ? '<circle cx="12" cy="12" r="7.5"/>' :
      '<path d="M6.5 5.4H12.7C17.9 5.4 17.9 11.6 12.7 11.6H6.5M6.5 5.4V18.6H13C19 18.6 19 11.6 13 11.6"/>';
  } else if (key === 'move') {
    mark = '<path d="M7 8L12 3L17 8M7 16L12 21L17 16" stroke-width="3"/>';
  } else {
    mark = `<path transform="rotate(${arrows[key]} 12 12)" d="M5 12L12 5L19 12M12 5V19"/>`;
  }
  cap.append(svg('-2 -2 28 28', mark));
  return cap;
}

export function mouseKey(button) {
  const shell = 'mouse-' + ++mouseId;
  const mouse = svg('0 0 24 30', `
    <defs><linearGradient id="${shell}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--mouse-high)"/>
      <stop offset="1" stop-color="var(--mouse-low)"/>
    </linearGradient></defs>
    <rect x="2" y="1" width="20" height="28" rx="9.5" fill="url(#${shell})" stroke="var(--mouse-rim)" stroke-width="1.25"/>
    <path d="M3 14h18M12 1v14" stroke="var(--key-bed)" stroke-width="1.5"/>
    <path class="left" d="M3 13v-2.5C3 5.8 6.2 2.3 11 2v11z"/>
    <path class="right" d="M21 13v-2.5C21 5.8 17.8 2.3 13 2v11z"/>
    <rect x="9" y="5" width="6" height="11" rx="3" fill="var(--key-bed)"/>
    <rect class="wheel" x="10" y="6" width="4" height="9" rx="2"/>
    <path d="M6 23q6 7 12 0" stroke="var(--key-rim)"/>`);
  mouse.removeAttribute('aria-hidden');
  mouse.setAttribute('role', 'img');
  mouse.setAttribute('aria-label', {left: 'Left mouse button', right: 'Right mouse button', wheel: 'Mouse wheel'}[button]);
  mouse.classList.add('ox-mouse-key');
  mouse.dataset.button = button;
  return mouse;
}

export function showHints(footer, config, device, multiple, submenu) {
  const { controlHints, symbols, compactHints } = config;
  footer.hidden = controlHints === 'off';
  if (footer.hidden) return;
  const auto = controlHints === 'auto';
  const pad = symbols !== 'off' && (auto ? device === 'pad' : controlHints === 'controller');
  const mouseOnly = controlHints === 'mouse';
  const desktop = controlHints === 'both' || (auto && !pad);
  const mode = pad ? symbols : mouseOnly ? 'mouse' : desktop ? 'desktop' : 'keyboard';
  const layout = [mode, multiple, submenu, config.mouseButton, compactHints].join(':');
  if (footer.dataset.layout !== layout) {
    footer.dataset.layout = layout;
    footer.toggleAttribute('data-compact', compactHints);
    footer.replaceChildren();
    function group(action, keys, mouse) {
      // Right-click releases the pointer; it is not a back or close shortcut.
      if (mouseOnly && !mouse) return;
      const span = document.createElement('span');
      span.dataset.hint = action;
      if (pad) span.append(padKey(action, symbols));
      else {
        if (!mouseOnly) span.append(...keys.map(key => keycap(key, compactHints)));
        if ((desktop || mouseOnly) && mouse) span.append(mouseKey(mouse));
      }
      span.append(document.createElement('span'));
      footer.append(span);
    }
    if (multiple) group('move', ['up', 'down'], 'wheel');
    group('select', ['Enter'], config.mouseButton);
    group('back', [submenu ? 'Backspace' : 'Esc']);
  }
  const labels = { move: config.moveLabel, select: config.selectLabel, back: submenu ? config.backLabel : config.closeLabel };
  for (const span of footer.children) {
    const label = labels[span.dataset.hint];
    if (span.lastElementChild.textContent !== label) span.lastElementChild.textContent = label;
  }
}

const releases = new WeakMap();
export function pressControl(root, action, device, held = false) {
  const move = action === 'up' || action === 'down';
  if (root.hidden || !(move || action === 'back' || action === 'select')) return;
  const group = root.querySelector(`[data-hint="${move ? 'move' : action}"]`);
  if (!group) return;
  // A pinned legend must not light up a key on a different input device.
  const key = device === 'pad' ? group.querySelector('.ox-pad-key') :
    device === 'wheel' || device === 'mouse' ? group.querySelector('.ox-mouse-key') :
    group.querySelector(move ? `[data-key="${action}"]` : '.ox-keycap');
  if (!key) return;
  clearTimeout(releases.get(key));
  key.setAttribute('data-down', '');
  if (held && move) {
    key.dataset.held = performance.now();
  } else if (!key.hasAttribute('data-held')) {
    releases.set(key, setTimeout(() => key.removeAttribute('data-down'), 95));
  }
}

export function releaseControls(root, action) {
  for (const key of root.querySelectorAll('[data-held]')) {
    if (action && action !== key.dataset.key && key.dataset.key !== 'move') continue;
    const delay = action ? Math.max(0, 95 - (performance.now() - Number(key.dataset.held))) : 0;
    delete key.dataset.held;
    releases.set(key, setTimeout(() => key.removeAttribute('data-down'), delay));
  }
}
