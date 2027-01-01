import { Keycap } from '../../components/Keycap';
import React from 'react';
import { useControlHints } from '../../hooks/useController';
import { PadKey } from '../../components/PadHints';
import { textButton } from './textButton';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { Box, createStyles, Group } from '@mantine/core';
import ReactMarkdown from 'react-markdown';
import ScaleFade from '../../transitions/ScaleFade';
import remarkGfm from 'remark-gfm';
import type { TextUiPosition, TextUiProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';

const useStyles = createStyles((theme, params: { position?: TextUiPosition }) => ({
  wrapper: {
    inset: 0,
    pointerEvents: 'none',
    position: 'absolute',
    display: params.position === 'right-center' ? 'contents' : 'flex',
    alignItems:
      params.position === 'top-center' ? 'baseline' : params.position === 'bottom-center' ? 'flex-end' : 'center',
    justifyContent: params.position === 'left-center' ? 'flex-start' : 'center',
  },
  container: {
    fontSize: 'max(15px, var(--ox-label-size))',
    maxWidth: 'min(460px, calc(var(--ox-ui-viewport-width) - 48px))',
    overflowWrap: 'anywhere',
    padding: 0,
    margin: params.position === 'right-center' ? 0 : 'var(--ox-hud-inset)',
    color: 'var(--ox-text)',
    fontFamily: 'var(--ox-ui-font)',
    fontWeight: 800,
    letterSpacing: 'var(--ox-body-letter-spacing)',
    lineHeight: 1.45,
    '&:not([data-custom-surface])': { textShadow: 'var(--ox-hud-text-shadow)' },
    '&[data-custom-surface]': { padding: 'max(6px, .55vh) max(8px, .75vh)' },
    '& .ox-text-ui__copy': { minWidth: 0, display: 'grid', gap: 5, justifyItems: 'start' },
    '& .ox-text-ui__copy > *': { minWidth: 0 },
    '& .ox-text-ui__row': {
      display: 'flex',
      alignItems: 'center',
      columnGap: 12,
    },
    '& .ox-text-ui__binding': {
      display: 'grid',
      placeItems: 'center',
      minWidth: '2.35em',
      flexShrink: 0,
    },
    '& .ox-text-ui__binding .ox-pad-key': { fontSize: '0.95em' },
  },
  iconShell: {
    display: 'grid',
    placeItems: 'center',
    flexShrink: 0,
    fontSize: '1.7em',
    '&[data-stacked]': { fontSize: '2.4em', width: '1.4em', height: '1.4em' },
    width: '1.65em',
    height: '1.65em',
    background: 'var(--wh-ink)',
    boxShadow: 'var(--wh-bevel), inset 0 -3px var(--wh-yellow)',
    borderRadius: 3,
    filter: 'var(--ox-hud-shadow)',
  },
}));

// Format simple ox_lib [key] prompts without stripping links, Markdown or script styles.
function promptLines(text: string, held: string[], hidden: boolean, keys?: TextUiProps['controllerKeys']) {
  const rows = text.trimEnd().split('\n').map((line) => line.match(/^\s*\[([^\]]{1,12})\]\s+(.+?)\s*$/));
  if (!rows.every((row): row is RegExpMatchArray => row !== null)) return null;
  const bindings = rows.map(([, key]) => textButton(keys, key));
  const mapped = bindings.some(Boolean);
  return rows.map(([, key, label], index) => {
    const button = bindings[index];
    const hint = hidden ? null : button ? <PadKey name={button} /> : <Keycap name={key} held={held.includes(key.trim().toUpperCase())} />;
    return (
      <div className="ox-text-ui__row" key={index}>
        {mapped ? <span className="ox-text-ui__binding">{hint}</span> : hint}
        <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]}>
          {label}
        </ReactMarkdown>
      </div>
    );
  });
}

const TextUI: React.FC = () => {
  const [data, setData] = React.useState<TextUiProps>({
    text: '',
    position: 'right-center',
  });
  const [visible, setVisible] = React.useState(false);
  const hints = useControlHints();
  const keys = hints === 'controller' && data.controllerKeys;
  const [held, setHeld] = React.useState<string[]>([]);
  useNuiEvent<string[]>('textUiKeys', (keys) => setHeld(Array.isArray(keys) ? keys : []));
  const lines = React.useMemo(() => promptLines(data.text, held, hints === 'off', keys), [data.text, held, hints, keys]);
  const { classes } = useStyles({ position: data.position });

  useNuiEvent<TextUiProps>('textUi', (data) => {
    if (!data.position) data.position = 'right-center'; // Default right position
    setHeld([]);
    setData(data);
    setVisible(true);
  });

  useNuiEvent('textUiHide', () => setVisible(false));

  return (
    <>
      <Box className={`${classes.wrapper} ox-text-ui-stage`} data-position={data.position}>
        <ScaleFade visible={visible}>
          <Box
            style={data.style}
            data-custom-surface={Boolean(data.style?.background || data.style?.backgroundColor) || undefined}
            className={`${classes.container} ox-text-ui`}
          >
            <Group className="ox-text-ui__content" spacing={14} noWrap>
              {data.icon && (
                <Box
                  className={`${classes.iconShell} ox-text-ui__icon`}
                  data-stacked={lines && lines.length > 1 || undefined}
                  style={{ alignSelf: !data.alignIcon || data.alignIcon === 'center' ? 'center' : 'start' }}
                >
                  <LibIcon
                    icon={data.icon}
                    fixedWidth
                    size="sm"
                    animation={data.iconAnimation}
                    style={{
                      color: data.iconColor || 'var(--ox-accent)',
                    }}
                  />
                </Box>
              )}
              <div className="ox-text-ui__copy">
                {lines ?? (
                  <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]}>
                    {data.text}
                  </ReactMarkdown>
                )}
              </div>
            </Group>
          </Box>
        </ScaleFade>
      </Box>
    </>
  );
};

export default TextUI;
