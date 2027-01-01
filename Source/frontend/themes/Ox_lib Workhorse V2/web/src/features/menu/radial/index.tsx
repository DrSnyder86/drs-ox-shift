import { Keycap } from '../../../components/Keycap';
import { MouseKey, useMouseOnly } from '../../../components/MouseHints';
import { PadHints } from '../../../components/PadHints';
import { useControlHints, useController } from '../../../hooks/useController';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { fetchNui } from '../../../utils/fetchNui';
import { isIconUrl } from '../../../utils/isIconUrl';
import ScaleFade from '../../../transitions/ScaleFade';
import type { RadialMenuItem } from '../../../typings';
import { useLocales } from '../../../providers/LocaleProvider';
import { useConfig } from '../../../providers/ConfigProvider';
import BrandMark from '../../../components/BrandMark';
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

// All dimensions share a 520-unit coordinate space. Adjacent hit sectors
// meet exactly; the narrow seams between their steel faces are visual only.
const SIZE = 520;
const RADIUS = 254;
const INNER = 108;
const STATION_RADIUS = 184;
const point = (degrees: number, radius: number) => {
  const a = (degrees * Math.PI) / 180;
  return { x: Math.sin(a) * radius, y: -Math.cos(a) * radius };
};

// Two stations sit left and right; larger wheels start at twelve o'clock.
const bearing = (index: number, count: number) => (index * 360) / count - (count === 2 ? 90 : 0);

function stickIndex(x: number, y: number, count: number, current: number) {
  if (Math.hypot(x, y) < 0.35) return current;
  const angle = (Math.atan2(x, -y) * 180) / Math.PI;
  const step = 360 / count;
  // Compare across the 0/360 seam and keep a small buffer against stick jitter.
  const delta = ((angle - bearing(current, count) + 540) % 360) - 180;
  if (Math.abs(delta) < step / 2 + 3) return current;
  return Math.round(((angle - bearing(0, count) + 360) % 360) / step) % count;
}

function sector(index: number, count: number) {
  const angle = bearing(index, count);
  const center = point(angle, STATION_RADIUS);
  const local = (degrees: number, radius: number) => {
    const p = point(degrees, radius);
    return `${p.x - center.x} ${p.y - center.y}`;
  };
  // Keep a lone option by its icon rather than activating the entire wheel.
  const half = Math.min(90, 180 / count);
  const left = angle - half;
  const right = angle + half;
  const hit = [
    `M ${local(left, RADIUS)}`,
    `A ${RADIUS} ${RADIUS} 0 0 1 ${local(right, RADIUS)}`,
    `L ${local(right, INNER)}`,
    `A ${INNER} ${INNER} 0 0 0 ${local(left, INNER)} Z`,
  ].join(' ');

  // Offset the edges in linear units, so the gaps stay even across the ring.
  const outer = RADIUS - 4;
  const inner = INNER + 4;
  const inset = (radius: number, distance = 2.5) => (Math.asin(distance / radius) * 180) / Math.PI;
  const start = (radius: number, d?: number) => local(left + inset(radius, d), radius);
  const end = (radius: number, d?: number) => local(right - inset(radius, d), radius);
  const face = [
    `M ${start(outer, 11)}`,
    `A ${outer} ${outer} 0 0 1 ${end(outer, 11)}`,
    `Q ${end(outer)} ${end(outer - 9)}`,
    `L ${end(inner + 8)}`,
    `Q ${end(inner)} ${end(inner, 10)}`,
    `A ${inner} ${inner} 0 0 0 ${start(inner, 10)}`,
    `Q ${start(inner)} ${start(inner + 8)}`,
    `L ${start(outer - 9)}`,
    `Q ${start(outer)} ${start(outer, 11)} Z`,
  ].join(' ');
  return {
    hit,
    face,
    style: {
      left: `${50 + (center.x / SIZE) * 100}%`,
      top: `${50 + (center.y / SIZE) * 100}%`,
    },
  };
}

const RadialMenu: React.FC = () => {
  const { locale } = useLocales();
  const mouseOnly = useMouseOnly();
  const hints = useControlHints(true);
  const { config } = useConfig();
  const [visible, setVisible] = useState(false);
  const [menu, setMenu] = useState<{ items: RadialMenuItem[]; sub?: boolean; page: number }>({
    items: [],
    sub: false,
    page: 1,
  });
  const [padIndex, setPadIndex] = useState(0);
  const [active, setActive] = useState<Highlight | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);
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
      const tiles = root.querySelectorAll<HTMLButtonElement>('.ox-workhorse-radial__option');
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
    <div className="ox-radial-anchor" data-position={config.radialPosition}>
      <ScaleFade visible={visible}>
        <div
          className="ox-workhorse-radial"
          data-count={menuItems.length}
          ref={container}
          data-controller={usingPad || undefined}
          role="group"
          aria-label="Radial menu"
          onContextMenu={(event) => {
            event.preventDefault();
            goBack(false);
          }}
        >
          <div className="ox-workhorse-radial__stations">
            {menuItems.map((item, index) => {
              const { hit, face, style } = sector(index, menuItems.length);
              return (
                <button
                  key={pageStart + index}
                  className="ox-workhorse-radial__option"
                  type="button"
                  style={style}
                  data-active={index === selected || undefined}
                  aria-label={item.label}
                  data-selected={(usingPad && padIndex === index) || undefined}
                  aria-current={(usingPad && padIndex === index) || undefined}
                  {...highlightEvents(index)}
                  onClick={() => fetchNui('radialClick', pageStart + index)}
                >
                  <svg className="ox-workhorse-radial__segment" viewBox="-60 -48 120 96" aria-hidden="true">
                    <path className="ox-workhorse-radial__hit" d={hit} />
                    <path className="ox-workhorse-radial__lip" d={face} />
                    <path className="ox-workhorse-radial__face" d={face} />
                  </svg>
                  <span className="ox-workhorse-radial__icon">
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
                  <span className="ox-workhorse-radial__label">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          {readout ? (
            <div aria-hidden="true" className="ox-workhorse-radial__readout" data-long={readout.length > 18 || undefined}>
              {readout}
            </div>
          ) : (
            <BrandMark variant="header" className="ox-workhorse-radial__brand" />
          )}
          <div className="ox-workhorse-radial__utilities">
            {pageCount > 1 && (
              <span className="ox-workhorse-radial__page" aria-live="polite">
                {menu.page}/{pageCount}
              </span>
            )}
            <button
              type="button"
              className="ox-workhorse-radial__utility ox-workhorse-radial__utility--hub"
              aria-label={backLabel}
              {...highlightEvents('back')}
              onClick={() => goBack(true)}
            >
              <LibIcon icon={!menu.sub && menu.page === 1 ? 'xmark' : 'arrow-rotate-left'} fixedWidth />
            </button>
            {hasNextPage && (
              <button
                type="button"
                className="ox-workhorse-radial__utility ox-workhorse-radial__utility--next"
                aria-label={moreLabel}
                {...highlightEvents('more')}
                onClick={() => changePage(true)}
              >
                <LibIcon icon="ellipsis-h" fixedWidth />
              </button>
            )}
          </div>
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
        </div>
      </ScaleFade>
    </div>
  );
};

export default RadialMenu;
