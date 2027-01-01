import { PadHints } from '../../../components/PadHints';
import { Keycap } from '../../../components/Keycap';
import { MouseKey, useMouseOnly } from '../../../components/MouseHints';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import BrandMark from '../../../components/BrandMark';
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

const MAX_ROW_ITEMS = 5;
const PAGE_ITEMS = MAX_ROW_ITEMS * 2;
type Highlight = number | 'back' | 'more';

function highlightedButton(button?: HTMLElement | null): Highlight | null {
  const control = button?.dataset.control;
  if (control === 'back' || control === 'more') return control;
  return control ? Number(control) : null;
}

const getPageCount = (itemCount: number) => Math.max(1, Math.ceil(itemCount / PAGE_ITEMS));

// Classic fills the lower row first. Both rows are centred, including partial rows.
function gridIndex(current: number, count: number, action: string, x: number, y: number) {
  const bottom = Math.min(count, MAX_ROW_ITEMS);
  const top = count - bottom;
  const above = current >= bottom;
  const start = above ? bottom : 0;
  const columns = above ? top : bottom;
  const column = current - start;
  if (action === 'stick') {
    if (Math.hypot(x, y) < 0.35) return current;
    // Small buffers keep the highlighted tile stable at the row and column boundaries.
    const upper = top > 0 && y < (above ? -0.12 : -0.28);
    const width = upper ? top : bottom;
    const target = ((Math.max(-1, Math.min(1, x)) + 1) / 2) * (width - 1);
    if (above === upper && Math.abs(target - column) < 0.58) return current;
    return (upper ? bottom : 0) + Math.round(target);
  }
  if (top && (action === 'up' || action === 'down')) {
    if (above === (action === 'up')) return current;
    const width = above ? bottom : top;
    const nearest = Math.round(column + (width - columns) / 2);
    return (above ? 0 : bottom) + Math.max(0, Math.min(width - 1, nearest));
  }
  const delta = action === 'left' || action === 'up' ? -1 : 1;
  return start + (column + delta + columns) % columns;
}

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
    const next = gridIndex(padIndex, count, action, x, y);
    if (next !== padIndex) {
      playThemeSound('tick');
      setPadIndex(next);
    }
  });

  const highlight = usingPad ? padIndex : active;
  const selected = typeof highlight === 'number' ? highlight : null;
  const readout = highlight === 'back' ? backLabel : highlight === 'more' ? moreLabel
    : selected !== null ? menuItems[selected]?.label : undefined;

  // Keep one highlighted button and one matching readout, including utilities.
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
      const tiles = root.querySelectorAll<HTMLButtonElement>('.ox-classic-radial__option');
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
      const next = selected === null ? padIndex : gridIndex(selected, menuItems.length, code.slice(5).toLowerCase(), 0, 0);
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
          className="ox-classic-radial"
          ref={container}
          data-controller={usingPad || undefined}
          role="group"
          aria-label="Radial menu"
          onContextMenu={(event) => {
            event.preventDefault();
            goBack(false);
          }}
        >
          <div className="ox-classic-radial__header">
            <BrandMark variant="compact" showText />
            {pageCount > 1 && (
              <span className="ox-classic-radial__page" aria-live="polite">
                {menu.page} / {pageCount}
              </span>
            )}
          </div>
          {readout && (
            <div aria-hidden="true" className="ox-menu-caption ox-classic-radial__readout">
              {readout}
            </div>
          )}
          <div className="ox-classic-radial__tiles">
            {menuItems.map((item, index) => (
              <button
                key={pageStart + index}
                className="ox-classic-radial__option"
                type="button"
                aria-label={item.label}
                data-selected={(usingPad && padIndex === index) || undefined}
                aria-current={(usingPad && padIndex === index) || undefined}
                {...highlightEvents(index)}
                onClick={() => fetchNui('radialClick', pageStart + index)}
              >
                <span className="ox-classic-radial__icon">
                  {typeof item.icon === 'string' && isIconUrl(item.icon) ? (
                    <img
                      src={item.icon}
                      alt=""
                      draggable={false}
                      width={Math.min(Math.max(item.iconWidth || 30, 0), 100)}
                      height={Math.min(Math.max(item.iconHeight || 30, 0), 100)}
                    />
                  ) : (
                    <LibIcon icon={item.icon as IconProp} fixedWidth />
                  )}
                </span>
                <span className="ox-classic-radial__label">{item.label}</span>
              </button>
            ))}
          </div>
          <div className="ox-classic-radial__utilities">
            <button
              type="button"
              className="ox-classic-radial__utility"
              aria-label={backLabel}
              {...highlightEvents('back')}
              onClick={() => goBack(true)}
            >
              <LibIcon icon={!menu.sub && menu.page === 1 ? 'xmark' : 'arrow-rotate-left'} fixedWidth />
            </button>
            {hasNextPage && (
              <button
                type="button"
                className="ox-classic-radial__utility ox-classic-radial__utility--next"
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
                  {menuItems.length > MAX_ROW_ITEMS && <><Keycap name="ArrowUp" /><Keycap name="ArrowDown" /></>}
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
