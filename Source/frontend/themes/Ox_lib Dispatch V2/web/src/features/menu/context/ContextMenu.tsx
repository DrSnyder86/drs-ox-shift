import { useControlHints, useController } from '../../../hooks/useController';
import { Keycap } from '../../../components/Keycap';
import { DesktopHints, MouseKey } from '../../../components/MouseHints';
import { PadHints } from '../../../components/PadHints';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { useEffect, useRef, useState } from 'react';
import { ContextMenuProps } from '../../../typings';
import ContextButton from './components/ContextButton';
import { fetchNui } from '../../../utils/fetchNui';
import ReactMarkdown from 'react-markdown';
import HeaderButton from './components/HeaderButton';
import ScaleFade from '../../../transitions/ScaleFade';
import MarkdownComponents from '../../../config/MarkdownComponents';
import BrandMark from '../../../components/BrandMark';
import { useLocales } from '../../../providers/LocaleProvider';
import './MenuRails.css';

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>('openContext', { id: id, back: true });
};

const ContextMenu: React.FC = () => {
  const { locale } = useLocales();
  const hints = useControlHints(true);
  const container = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuProps>({
    title: '',
    options: { '': { description: '', metadata: [] } },
  });

  const closeContext = () => {
    if (contextMenu.canClose === false) return;
    setVisible(false);
    fetchNui('closeContext');
  };

  const selectableRows = () => Array.from(container.current?.querySelectorAll<HTMLButtonElement>(
    'button.ox-context-option:enabled:not([data-read-only])') ?? []);
  const focus = (row?: HTMLButtonElement) => {
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'nearest' });
  };
  const { usingPad, active: owner } = useController('context', visible, ({ action }) => {
    if (action === 'back') return contextMenu.menu ? openMenu(contextMenu.menu) : closeContext();
    const rows = selectableRows();
    if (!rows.length) return;
    const index = rows.findIndex((row) => row === document.activeElement);
    if (action === 'select') return (rows[index] ?? rows[0]).click();
    if (action === 'up' || action === 'down' || action === 'left' || action === 'right') {
      const step = action === 'up' || action === 'left' ? -1 : 1;
      focus(rows[((index < 0 ? 0 : index) + step + rows.length) % rows.length]);
    }
  });

  useEffect(() => {
    if (usingPad && !selectableRows().some((row) => row === document.activeElement)) focus(selectableRows()[0]);
  }, [usingPad, contextMenu]);

  useEffect(() => {
    if (!visible || owner !== 'context') return;

    const keyHandler = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === 'Escape' && !e.repeat) return closeContext();
      if (document.activeElement !== document.body && !container.current?.contains(document.activeElement)) return;
      if (e.code === 'Backspace' && contextMenu.menu) {
        e.preventDefault();
        if (!e.repeat) openMenu(contextMenu.menu);
        return;
      }
      // Focused buttons handle Enter natively. Don't activate an unseen default option.
      if (e.code === 'Enter' && document.activeElement === document.body) {
        e.preventDefault();
        if (e.repeat) return;
        const hovered = container.current?.querySelector<HTMLButtonElement>('button.ox-context-option:hover');
        if (hovered) hovered.click();
        else focus(selectableRows()[0]);
        return;
      }
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.code)) return;
      const rows = container.current?.querySelectorAll<HTMLButtonElement>('button.ox-context-option:enabled');
      if (!rows?.length) return;
      e.preventDefault();
      const current = Array.prototype.indexOf.call(rows, document.activeElement);
      const previous = e.code === 'ArrowUp';
      const next =
        current < 0 ? (previous ? rows.length - 1 : 0) : (current + (previous ? -1 : 1) + rows.length) % rows.length;
      const target = rows[e.code === 'Home' ? 0 : e.code === 'End' ? rows.length - 1 : next];
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    };

    window.addEventListener('keydown', keyHandler);

    return () => window.removeEventListener('keydown', keyHandler);
  }, [visible, owner, contextMenu.canClose, contextMenu.menu]);

  useNuiEvent('hideContext', () => setVisible(false));

  useNuiEvent<ContextMenuProps>('showContext', async (data) => {
    if (visible) {
      setVisible(false);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    setActive(null);
    setContextMenu(data);
    setVisible(true);
  });

  const options = Object.entries(contextMenu.options);
  const position = options.findIndex(([key]) => key === active) + 1;

  return (
    <div ref={container} className="ox-context-menu" data-controller={usingPad || undefined} role="group" aria-label={contextMenu.title}>
      <ScaleFade visible={visible}>
        <div className="ox-context-menu__header">
          {contextMenu.menu && (
            <HeaderButton
              label="Back"
              icon="chevron-left"
              iconSize={16}
              handleClick={() => openMenu(contextMenu.menu)}
            />
          )}
          <div className="ox-context-menu__title-shell">
            <BrandMark variant="header" showText={false} />
            <div role="heading" aria-level={1} className="ox-context-menu__title">
              <ReactMarkdown components={MarkdownComponents}>{contextMenu.title}</ReactMarkdown>
            </div>
          </div>
          <span className="ox-menu-index">
            {position ? String(position).padStart(2, '0') : '– –'} / {String(options.length).padStart(2, '0')}
          </span>
          <HeaderButton
            label={locale.ui.close || 'Close'}
            icon="xmark"
            canClose={contextMenu.canClose}
            iconSize={18}
            handleClick={closeContext}
          />
        </div>
        <div className="ox-context-menu__options">
          <div className="ox-context-menu__stack">
            {options.map((option) => (
              <ContextButton controller={usingPad} key={option[0]} option={option} active={active === option[0]} onActive={setActive} />
            ))}
          </div>
        </div>
        {owner === 'context' && hints === 'controller' && (
          <PadHints allowBack={!!contextMenu.menu || contextMenu.canClose !== false} />
        )}
        {owner === 'context' && hints === 'keyboard' && (
          <DesktopHints scrollSelector=".ox-context-menu__options" className="ox-key-hints" aria-label="Context menu controls">
            <span><Keycap name="ArrowUp" /><Keycap name="ArrowDown" /> Move</span>
            <span><Keycap name="Enter" /><MouseKey button="left" /> Select</span>
            {contextMenu.menu ? (
              <span><Keycap name="Backspace" compact /> Back</span>
            ) : contextMenu.canClose !== false && (
              <span><Keycap name="Escape" /> Close</span>
            )}
          </DesktopHints>
        )}
      </ScaleFade>
    </div>
  );
};

export default ContextMenu;
