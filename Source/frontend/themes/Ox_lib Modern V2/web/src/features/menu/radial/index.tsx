import { Keycap } from '../../../components/Keycap';
import { MouseKey, useMouseOnly } from '../../../components/MouseHints';
import { PadHints } from '../../../components/PadHints';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { useControlHints, useController } from '../../../hooks/useController';
import { fetchNui } from '../../../utils/fetchNui';
import { isIconUrl } from '../../../utils/isIconUrl';
import ScaleFade from '../../../transitions/ScaleFade';
import type { RadialMenuItem } from '../../../typings';
import { useLocales } from '../../../providers/LocaleProvider';
import LibIcon from '../../../components/LibIcon';
import { playThemeSound } from '../../../utils/themeAudio';
import './radial.css';

const PAGE_ITEMS = 6;
type Highlight = number | 'back' | 'more';

function highlightedButton(button?: HTMLElement | null): Highlight | null {
  const control = button?.dataset.control;
  if (control === 'back' || control === 'more') return control;
  return control ? Number(control) : null;
}

const getPageCount = (itemCount: number) => Math.max(1, Math.ceil(itemCount / PAGE_ITEMS));

// The stick, hit sector, selection arc and keyboard target share a centre.
const sectorStep = (count: number) => Math.min(50, 192 / count);

function stickIndex(x: number, y: number, count: number, current: number) {
  // The fan sits above the hub. Retain the selection at rest and below the fan.
  if (Math.hypot(x, y) < 0.35) return current;
  const angle = (Math.atan2(x, -y) * 180) / Math.PI;
  if (Math.abs(angle) > 100) return current;
  const step = sectorStep(count);
  const position = angle / step + (count - 1) / 2;
  // A small angular buffer prevents slight stick drift toggling two adjacent wedges.
  if (Math.abs(position - current) * step < step / 2 + 3) return current;
  return Math.max(0, Math.min(count - 1, Math.round(position)));
}

const RADIUS = 246;
const INNER = 122;
const HALF_SIZE = 252;
const point = (degrees: number, radius: number) => {
  const a = (degrees * Math.PI) / 180;
  return { x: Math.sin(a) * radius, y: -Math.cos(a) * radius };
};

function sector(index: number, count: number) {
  const step = sectorStep(count);
  const angle = (index - (count - 1) / 2) * step;
  const center = point(angle, (RADIUS + INNER) / 2);
  const local = (degrees: number, radius: number) => {
    const p = point(degrees, radius);
    return `${p.x - center.x} ${p.y - center.y}`;
  };
  const edge = (radius: number) => step / 2 - 160 / radius;
  const outer = edge(RADIUS);
  const inner = edge(INNER);
  const path = [
    `M ${local(angle - outer, RADIUS)}`,
    `A ${RADIUS} ${RADIUS} 0 0 1 ${local(angle + outer, RADIUS)}`,
    `L ${local(angle + inner, INNER)}`,
    `A ${INNER} ${INNER} 0 0 0 ${local(angle - inner, INNER)} Z`,
  ].join(' ');
  return {
    path,
    cue: `M ${local(angle - 8, INNER)} A ${INNER} ${INNER} 0 0 1 ${local(angle + 8, INNER)}`,
    style: {
      left: `${50 + (center.x / (2 * HALF_SIZE)) * 100}%`,
      top: `${100 + (center.y / HALF_SIZE) * 100}%`,
      '--fan-shift-x': `${center.x * 0.028}px`,
      '--fan-shift-y': `${center.y * 0.028}px`,
    } as CSSProperties,
  };
}

const ModernAperture: React.FC = () => (
  <svg className="ox-modern-radial__aperture" viewBox="0 0 64 64" aria-hidden="true">
    <circle
      cx="32"
      cy="32"
      r="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="19 8.227"
    />
  </svg>
);

const RadialMenu: React.FC = () => {
  const { locale } = useLocales();
  const mouseOnly = useMouseOnly();
  const hints = useControlHints(true);
  const [visible, setVisible] = useState(false);
  const [menu, setMenu] = useState<{ items: RadialMenuItem[]; sub?: boolean; page: number }>({
    items: [],
    sub: false,
    page: 1,
  });
  const [active, setActive] = useState<Highlight | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);
  const [padIndex, setPadIndex] = useState(0);
  const pageCount = getPageCount(menu.items.length);
  const pageStart = (menu.page - 1) * PAGE_ITEMS;
  const menuItems = menu.items.slice(pageStart, pageStart + PAGE_ITEMS);
  const hasNextPage = menu.page < pageCount;
  const backLabel = menu.page > 1 ? 'Previous page' : menu.sub ? 'Back' : locale.ui.close || 'Close';
  const moreLabel = locale.ui.more || 'More';

  const changePage = (increment = false) => {
    const nextPage = menu.page + (increment ? 1 : -1);
    if (!visible || nextPage < 1 || nextPage > pageCount) return;
    setActive(null);
    playThemeSound('tick');
    setPadIndex(0);
    setMenu((current) => ({ ...current, page: nextPage }));
  };

  const goBack = (allowClose: boolean) => {
    if (menu.page > 1) changePage();
    else if (menu.sub) void fetchNui('radialBack');
    else if (allowClose) {
      setVisible(false);
      void fetchNui('radialClose');
    }
  };

  const { usingPad, active: owner } = useController('radial', visible, ({ action, x, y }) => {
    keyboard.current = false;
    if (action === 'back') return goBack(true);
    if (action === 'prev' || action === 'next') return changePage(action === 'next');
    const count = menuItems.length;
    if (!count) return;
    if (action === 'select') return void fetchNui('radialClick', pageStart + padIndex);
    const next = action === 'stick'
      ? stickIndex(x, y, count, padIndex)
      : (padIndex + (action === 'left' || action === 'up' ? -1 : 1) + count) % count;
    if (next !== padIndex) {
      playThemeSound('tick');
      setPadIndex(next);
    }
  });

  const highlight = usingPad ? padIndex : active;
  const selected = typeof highlight === 'number' ? highlight : null;
  const readout = highlight === 'back' ? backLabel : highlight === 'more' ? moreLabel
    : selected !== null ? menuItems[selected]?.label : null;

  // Keep one highlighted button and one matching action, including utilities.
  const highlightEvents = (target: Highlight) => ({
    'data-control': target,
    'data-highlight': highlight === target || undefined,
    onMouseEnter: () => {
      keyboard.current = false;
      setActive(target);
    },
    onMouseMove: () => {
      if (!keyboard.current) return;
      keyboard.current = false;
      setActive(target);
    },
    onMouseLeave: () => setActive(highlightedButton(container.current?.querySelector<HTMLButtonElement>('button:focus-visible'))),
    onFocus: () => setActive(target),
    onBlur: () => setActive((current) => current === target ? null : current),
  });

  // Page changes and submenus replace the previously focused tile.
  useLayoutEffect(() => {
    if (!visible || owner !== 'radial' || usingPad) return;
    const root = container.current;
    if (!root) return;
    if (keyboard.current) {
      const first = root.querySelector<HTMLButtonElement>(`button[data-control="${padIndex}"]`);
      first?.focus({ preventScroll: true });
      setActive(first ? padIndex : null);
    } else {
      const target = root.querySelector<HTMLButtonElement>('button:hover') ?? root.querySelector<HTMLButtonElement>('button:focus-visible');
      setActive(highlightedButton(target));
    }
  }, [visible, owner, menu, usingPad]);

  useEffect(() => {
    if (!visible || owner !== 'radial') return;
    const keyHandler = (event: KeyboardEvent) => {
      const root = container.current;
      if (!root || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const focused = document.activeElement;
      if (focused !== document.body && !root.contains(focused)) return;
      const { code } = event;
      if (code === 'Tab' || code === 'Enter' || code === 'Space' || code.startsWith('Arrow') ||
          code === 'PageUp' || code === 'PageDown' || code === 'Escape' || code === 'Backspace') {
        keyboard.current = true;
      }
      if (code === 'Escape' || code === 'Backspace') {
        event.preventDefault();
        if (!event.repeat) goBack(code === 'Escape');
        return;
      }
      if (code === 'PageUp' || code === 'PageDown') {
        event.preventDefault();
        if (!event.repeat) changePage(code === 'PageDown');
        return;
      }
      if (!menuItems.length || (!code.startsWith('Arrow') && code !== 'Enter')) return;
      const tiles = root.querySelectorAll<HTMLButtonElement>('.ox-modern-radial__option');
      if (code === 'Enter') {
        if (event.repeat) return event.preventDefault();
        if (focused?.matches('button[data-highlight]')) return; // The focused button activates natively.
        event.preventDefault();
        if (highlight === 'back') goBack(true);
        else if (highlight === 'more') changePage(true);
        else if (selected !== null) tiles[selected]?.click();
        else tiles[padIndex]?.focus({ preventScroll: true });
        return;
      }
      event.preventDefault();
      const delta = code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1;
      const next = selected === null ? padIndex : (selected + delta + menuItems.length) % menuItems.length;
      if (next !== selected) playThemeSound('tick');
      setPadIndex(next);
      setActive(next);
      tiles[next]?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', keyHandler);
    return () => window.removeEventListener('keydown', keyHandler);
  });

  useNuiEvent('openRadialMenu', (data: { items: RadialMenuItem[]; sub?: boolean; option?: string } | false) => {
    setActive(null);
    if (!data) return setVisible(false);
    if (!data.sub && !data.option && !menu.sub) keyboard.current = false;
    const optionIndex = data.option ? data.items.findIndex((item) => item.menu === data.option) : -1;
    setPadIndex(Math.max(0, optionIndex) % PAGE_ITEMS);
    setMenu({ ...data, page: Math.floor(Math.max(0, optionIndex) / PAGE_ITEMS) + 1 });
    setVisible(true);
  });

  useNuiEvent('refreshItems', (data: RadialMenuItem[]) => {
    setActive(null);
    setPadIndex(0);
    setMenu((current) => ({
      ...current,
      items: data,
      page: Math.min(current.page, getPageCount(data.length)),
    }));
  });

  return (
    <div className="ox-radial-anchor">
      <ScaleFade visible={visible}>
        <div
          className="ox-modern-radial"
          ref={container}
          data-controller={usingPad || undefined}
          role="group"
          aria-label="Radial menu"
          onContextMenu={(event) => {
            event.preventDefault();
            goBack(false);
          }}
        >
          <div className="ox-modern-radial__fan" data-count={menuItems.length}>
            {menuItems.map((item, index) => {
              const { path, cue, style } = sector(index, menuItems.length);
              return (
                <button
                  key={pageStart + index}
                  className="ox-modern-radial__option"
                  type="button"
                  style={style}
                  aria-label={item.label}
                  data-selected={(usingPad && padIndex === index) || undefined}
                  aria-current={(usingPad && padIndex === index) || undefined}
                  {...highlightEvents(index)}
                  onClick={() => fetchNui('radialClick', pageStart + index)}
                >
                  <svg className="ox-modern-radial__segment" viewBox="-42 -42 84 84" aria-hidden="true">
                    <path className="ox-modern-radial__hit" d={path} />
                    <path className="ox-modern-radial__cue" d={cue} />
                  </svg>
                  <span className="ox-modern-radial__icon">
                    {typeof item.icon === 'string' && isIconUrl(item.icon) ? (
                      <img
                        src={item.icon}
                        alt=""
                        draggable={false}
                        width={Math.min(Math.max(item.iconWidth || 24, 12), 28)}
                        height={Math.min(Math.max(item.iconHeight || 24, 12), 28)}
                      />
                    ) : (
                      <LibIcon icon={item.icon as IconProp} fixedWidth />
                    )}
                  </span>
                  <span className="ox-modern-radial__label">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          {readout && (
            <div aria-hidden="true" className="ox-modern-radial__readout">
              {readout}
            </div>
          )}
          {owner === 'radial' && hints === 'controller' && <PadHints pages={pageCount > 1} />}
          {owner === 'radial' && hints === 'keyboard' && (
            <div className="ox-key-hints" aria-label="Radial menu controls">
              {!mouseOnly && menuItems.length > 1 && (
                <span>
                  <Keycap name="ArrowLeft" />
                  <Keycap name="ArrowRight" /> Move
                </span>
              )}
              {!mouseOnly && pageCount > 1 && (
                <span>
                  {menu.page > 1 && <Keycap name="PageUp" />}
                  {hasNextPage && <Keycap name="PageDown" />} Page
                </span>
              )}
              {menuItems.length > 0 && <span>{!mouseOnly && <Keycap name="Enter" />}<MouseKey button="left" /> Select</span>}
              {menu.sub || menu.page > 1 ? (
                <span>{!mouseOnly && <Keycap name="Backspace" compact />}<MouseKey button="right" /> Back</span>
              ) : (
                !mouseOnly && <span><Keycap name="Escape" /> Close</span>
              )}
            </div>
          )}
          <div className="ox-modern-radial__utilities">
            {pageCount > 1 && (
              <span className="ox-modern-radial__page" aria-live="polite">
                {menu.page} / {pageCount}
              </span>
            )}
            <button
              type="button"
              className="ox-modern-radial__utility ox-modern-radial__utility--aperture"
              aria-label={backLabel}
              {...highlightEvents('back')}
              onClick={() => goBack(true)}
            >
              <ModernAperture />
              <LibIcon icon={!menu.sub && menu.page === 1 ? 'xmark' : 'arrow-rotate-left'} fixedWidth />
            </button>
            {hasNextPage && (
              <button
                type="button"
                className="ox-modern-radial__utility ox-modern-radial__utility--next"
                aria-label={moreLabel}
                {...highlightEvents('more')}
                onClick={() => changePage(true)}
              >
                <LibIcon icon="ellipsis-h" fixedWidth />
              </button>
            )}
          </div>
        </div>
      </ScaleFade>
    </div>
  );
};

export default RadialMenu;
