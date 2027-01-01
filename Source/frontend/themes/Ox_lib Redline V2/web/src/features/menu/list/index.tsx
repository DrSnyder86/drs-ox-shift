import { MouseKey, useMouseOnly } from '../../../components/MouseHints';
import { useControlHints, useController } from '../../../hooks/useController';
import { Keycap } from '../../../components/Keycap';
import { PadHints } from '../../../components/PadHints';
import { Box, Stack, Tooltip } from '@mantine/core';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNuiEvent } from '../../../hooks/useNuiEvent';
import ListItem from './ListItem';
import Header from './Header';
import FocusTrap from 'focus-trap-react';
import { fetchNui } from '../../../utils/fetchNui';
import type { MenuSettings } from '../../../typings';
import { playThemeSound } from '../../../utils/themeAudio';
import { isEnvBrowser } from '../../../utils/misc';
import '../context/MenuRails.css';

const ListMenu: React.FC = () => {
  const mouseOnly = useMouseOnly();
  const hints = useControlHints(isEnvBrowser());
  const [menu, setMenu] = useState<MenuSettings>({
    position: 'top-left',
    title: '',
    items: [],
  });
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const [indexStates, setIndexStates] = useState<Record<number, number>>({});
  const [checkedStates, setCheckedStates] = useState<Record<number, boolean>>({});
  const latestChecks = useRef(checkedStates);
  const listRefs = useRef<Array<HTMLDivElement | null>>([]);
  const firstRenderRef = useRef(false);
  const browserInteractive = isEnvBrowser();

  const closeMenu = (ignoreFetch?: boolean, keyPressed?: string, forceClose?: boolean) => {
    if (menu.canClose === false && !forceClose) return;
    setVisible(false);
    if (!ignoreFetch) fetchNui('closeMenu', keyPressed);
  };

  const selectItem = (itemIndex: number) => {
    if (!menu.items[itemIndex]) return;
    firstRenderRef.current = false;
    setSelected(itemIndex);
  };

  const changeItemIndex = (itemIndex: number, direction: -1 | 1) => {
    const values = menu.items[itemIndex]?.values;
    if (!Array.isArray(values) || values.length === 0) return;

    firstRenderRef.current = false;
    setSelected(itemIndex);
    setIndexStates((current) => {
      const currentIndex = current[itemIndex] ?? 0;
      const nextIndex = (currentIndex + direction + values.length) % values.length;
      return { ...current, [itemIndex]: nextIndex };
    });
  };

  const activateItem = (itemIndex: number) => {
    const item = menu.items[itemIndex];
    if (!item) return;

    firstRenderRef.current = false;
    setSelected(itemIndex);

    if (item.checked !== undefined && !item.values) {
      // Send each toggle before a fast second toggle or menu close can swallow it.
      const checked = !latestChecks.current[itemIndex];
      latestChecks.current = { ...latestChecks.current, [itemIndex]: checked };
      setCheckedStates(latestChecks.current);
      fetchNui('changeChecked', [itemIndex, checked]).catch();
      return;
    }

    fetchNui('confirmSelected', [itemIndex, indexStates[itemIndex]]).catch();
    if (item.close === undefined || item.close) setVisible(false);
  };

  const { active } = useController('list', visible, ({ action }) => {
    if (action === 'back') return closeMenu(false, 'Escape');
    if (action === 'select') return activateItem(selected);
    if (action === 'left' || action === 'right') return changeItemIndex(selected, action === 'left' ? -1 : 1);
    if (action === 'up' || action === 'down') moveSelection(action === 'up' ? -1 : 1);
  });

  function moveSelection(delta: number) {
    if (menu.items.length < 2) return;
    firstRenderRef.current = false;
    playThemeSound('tick');
    setSelected((current) => (current + delta + menu.items.length) % menu.items.length);
  }

  const moveMenu = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (active !== 'list' || e.defaultPrevented) return;
    if (!['Home', 'End', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) return;
    e.preventDefault();
    if (firstRenderRef.current) firstRenderRef.current = false;
    switch (e.code) {
      case 'Home':
        selectItem(0);
        break;
      case 'End':
        selectItem(menu.items.length - 1);
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        moveSelection(e.code === 'ArrowDown' ? 1 : -1);
        break;
      case 'ArrowRight':
        changeItemIndex(selected, 1);
        break;
      case 'ArrowLeft':
        changeItemIndex(selected, -1);
        break;
      case 'Space':
      case 'Enter':
        if (e.repeat) return;
        activateItem(selected);
        break;
    }
  };

  useEffect(() => {
    if (!menu.items[selected]?.values || firstRenderRef.current) return;
    const timer = setTimeout(() => {
      fetchNui('changeIndex', [selected, indexStates[selected]]).catch();
    }, 100);
    return () => clearTimeout(timer);
  }, [indexStates]);

  useEffect(() => {
    if (!visible || !menu.items[selected]) return;
    listRefs.current[selected]?.scrollIntoView({
      block: 'nearest',
      inline: 'start',
    });
    listRefs.current[selected]?.focus({ preventScroll: true });
    // debounces the callback to avoid spam
    const timer = setTimeout(() => {
      fetchNui('changeSelected', [
        selected,
        menu.items[selected].values
          ? indexStates[selected]
          : menu.items[selected].checked !== undefined
          ? latestChecks.current[selected]
          : null,
        menu.items[selected].values ? 'isScroll' : menu.items[selected].checked !== undefined ? 'isCheck' : null,
      ]).catch();
    }, 100);
    return () => clearTimeout(timer);
  }, [selected, menu, visible]);

  useEffect(() => {
    if (!visible || active !== 'list') return;

    const keyHandler = (e: KeyboardEvent) => {
      if (!e.defaultPrevented && !e.repeat && ['Escape', 'Backspace'].includes(e.code)) closeMenu(false, e.code);
    };

    window.addEventListener('keydown', keyHandler);

    return () => window.removeEventListener('keydown', keyHandler);
  }, [visible, active, menu.canClose]);

  const isValuesObject = useCallback(
    (values?: Array<string | { label: string; description: string }>) => {
      return Array.isArray(values) && typeof values[indexStates[selected]] === 'object';
    },
    [indexStates, selected]
  );

  useNuiEvent('closeMenu', () => closeMenu(true, undefined, true));

  useNuiEvent('setMenu', (data: MenuSettings) => {
    firstRenderRef.current = true;
    if (!data.startItemIndex || data.startItemIndex < 0) data.startItemIndex = 0;
    else if (data.startItemIndex >= data.items.length) data.startItemIndex = data.items.length - 1;
    setSelected(data.startItemIndex);
    if (!data.position) data.position = 'top-left';
    listRefs.current = [];
    setMenu(data);
    setVisible(true);
    const arrayIndexes: { [key: number]: number } = {};
    const checkedIndexes: { [key: number]: boolean } = {};
    for (let i = 0; i < data.items.length; i++) {
      if (Array.isArray(data.items[i].values)) arrayIndexes[i] = (data.items[i].defaultIndex || 1) - 1;
      else if (data.items[i].checked !== undefined) checkedIndexes[i] = data.items[i].checked || false;
    }
    setIndexStates(arrayIndexes);
    latestChecks.current = checkedIndexes;
    setCheckedStates(checkedIndexes);
    listRefs.current[data.startItemIndex]?.focus();
  });

  const item = menu.items[selected];
  return (
    <>
      {visible && item && (
        <Tooltip
          label={
            isValuesObject(menu.items[selected].values)
              ? // @ts-ignore
                menu.items[selected].values[indexStates[selected]].description
              : menu.items[selected].description
          }
          opened={
            isValuesObject(menu.items[selected].values)
              ? // @ts-ignore
                !!menu.items[selected].values[indexStates[selected]].description
              : !!menu.items[selected].description
          }
          transitionDuration={0}
          classNames={{ tooltip: 'ox-list-menu__detail' }}
        >
          <Box className="ox-list-menu" data-position={menu.position} data-preview={browserInteractive || undefined}>
            <Header title={menu.title} selected={selected} count={menu.items.length} />
            <Box className="ox-list-menu__options" onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => moveMenu(e)}>
              <FocusTrap active={visible} focusTrapOptions={{ initialFocus: false, escapeDeactivates: false, allowOutsideClick: (event) =>
                browserInteractive && event.target instanceof Element && !!event.target.closest('.ox-pad-test, .ox-dev-launcher') }}>
                <Stack className="ox-list-menu__stack" role="group" aria-label={menu.title}>
                  {menu.items.map((item, index) => (
                    <React.Fragment key={`menu-item-${index}`}>
                      {item.label && (
                        <ListItem
                          index={index}
                          selected={index === selected}
                          showKeys={active === 'list' && hints === 'keyboard' && !mouseOnly && index === selected}
                          item={item}
                          scrollIndex={indexStates[index]}
                          checked={checkedStates[index]}
                          browserInteractive={browserInteractive}
                          onSelect={() => selectItem(index)}
                          onActivate={() => activateItem(index)}
                          onPreviousValue={() => changeItemIndex(index, -1)}
                          onNextValue={() => changeItemIndex(index, 1)}
                          ref={listRefs}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </Stack>
              </FocusTrap>
            </Box>
            {active === 'list' && hints === 'controller' && (
              <PadHints toggle={item.checked !== undefined && !item.values} adjust={!!item.values} allowBack={menu.canClose !== false} />
            )}
            {active === 'list' && hints === 'keyboard' && (
              <div className="ox-key-hints" aria-label="List menu controls">
                {!mouseOnly && menu.items.length > 1 && <span><Keycap name="ArrowUp" /><Keycap name="ArrowDown" /> Move</span>}
                <span>{!mouseOnly && <Keycap name="Enter" />}{browserInteractive && <MouseKey button="left" />} {item.checked !== undefined && !item.values ? 'Toggle' : 'Select'}</span>
                {!mouseOnly && menu.canClose !== false && <span><Keycap name="Escape" /> Close</span>}
              </div>
            )}
          </Box>
        </Tooltip>
      )}
    </>
  );
};

export default ListMenu;
