import { Keycap } from '../../../components/Keycap';
import { MouseKey, useMouseOnly } from '../../../components/MouseHints';
import { PadHints } from '../../../components/PadHints';
import { useControlHints, useController } from '../../../hooks/useController';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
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

// One row of switch caps around a rotary selector. Coordinates use the
// same 504 x 252 space as the dial and stay centered on the NUI cursor.
const bearing = (index: number, count: number) => (index - (count - 1) / 2) * (count < 5 ? 46 : 36);

function switchPosition(index: number, count: number): CSSProperties {
  const angle = bearing(index, count) * (Math.PI / 180);
  return {
    left: `${50 + (Math.sin(angle) * 196 / 504) * 100}%`,
    top: `${100 - (Math.cos(angle) * 196 / 252) * 100}%`,
  };
}

// Match the drawn centers, retaining the current selection at rest and below the fan.
function stickIndex(x: number, y: number, count: number, current: number) {
  if (Math.hypot(x, y) < 0.35) return current;
  const angle = (Math.atan2(x, -y) * 180) / Math.PI;
  if (Math.abs(angle) > 100) return current;
  let closest = current;
  // Keep a three-degree buffer on either side of the boundary between options.
  let distance = Math.abs(angle - bearing(current, count)) - 6;
  for (let i = 0; i < count; i++) {
    const delta = Math.abs(angle - bearing(i, count));
    if (delta < distance) {
      closest = i;
      distance = delta;
    }
  }
  return closest;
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
  const [padIndex, setPadIndex] = useState(0);
  const [active, setActive] = useState<Highlight | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const keyboard = useRef(false);
  const pageCount = getPageCount(menu.items.length);
  const pageStart = (menu.page - 1) * PAGE_ITEMS;
  const menuItems = menu.items.slice(pageStart, pageStart + PAGE_ITEMS);
  const hasNextPage = menu.page < pageCount;
  const backLabel = menu.page > 1 ? 'Previous page' : menu.sub ? 'Back' : locale.ui.close || 'Close';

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
      const tiles = root.querySelectorAll<HTMLButtonElement>('.ox-ironclad-radial__option');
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
          className="ox-ironclad-radial"
          ref={container}
          data-controller={usingPad || undefined}
          role="group"
          aria-label="Radial menu"
          onContextMenu={(event) => {
            event.preventDefault();
            goBack(false);
          }}
        >
          <div className="ox-ironclad-radial__fan" data-count={menuItems.length}>
            <svg className="ox-ironclad-radial__selector" viewBox="-252 -252 504 252" aria-hidden="true">
              <path d="M-136 0a136 136 0 0 1 272 0" stroke="var(--ic-recess)" strokeWidth="9" />
              <path d="M-136 0a136 136 0 0 1 272 0" stroke="var(--ic-rim)" strokeWidth="4" />
              {menuItems.map((_, index) => (
                <g key={index} transform={`rotate(${bearing(index, menuItems.length)})`}>
                  <rect x="-4" y="-145" width="8" height="18" rx="2"
                    fill={selected === index ? 'var(--ox-accent)' : 'var(--ic-lcd)'} stroke="var(--ic-recess)" strokeWidth="2" />
                  {selected === index && <path d="M-7 -112 L0 -122 L7 -112Z" fill="var(--ox-accent)" />}
                </g>
              ))}
            </svg>
            {menuItems.map((item, index) => {
              const style = switchPosition(index, menuItems.length);
              return (
                <button
                  key={pageStart + index}
                  className="ox-ironclad-radial__option"
                  type="button"
                  style={style}
                  aria-label={item.label}
                  data-active={index === selected || undefined}
                  data-selected={(usingPad && padIndex === index) || undefined}
                  aria-current={(usingPad && padIndex === index) || undefined}
                  {...highlightEvents(index)}
                  onClick={() => fetchNui('radialClick', pageStart + index)}
                >
                  <span className="ox-ironclad-radial__face" aria-hidden="true" />
                  <span className="ox-ironclad-radial__icon">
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
                  <span className="ox-ironclad-radial__label">{item.label}</span>
                </button>
              );
            })}
          </div>
          {selected !== null && menuItems[selected] && (
            <div aria-hidden="true" className="ox-ironclad-radial__readout" data-long={menuItems[selected].label.length > 34 || undefined}>
              {menuItems[selected].label}
            </div>
          )}
          <div className="ox-ironclad-radial__utilities">
            {pageCount > 1 && (
              <span className="ox-ironclad-radial__page" aria-live="polite">
                {menu.page} / {pageCount}
              </span>
            )}
            <button
              type="button"
              className="ox-ironclad-radial__utility ox-ironclad-radial__utility--hub"
              title={backLabel}
              aria-label={backLabel}
              {...highlightEvents('back')}
              onClick={() => goBack(true)}
            >
              <LibIcon icon={!menu.sub && menu.page === 1 ? 'xmark' : 'arrow-rotate-left'} fixedWidth />
            </button>
            {hasNextPage && (
              <button
                type="button"
                className="ox-ironclad-radial__utility ox-ironclad-radial__utility--next"
                title={locale.ui.more || 'More'}
                aria-label={locale.ui.more || 'More'}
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
