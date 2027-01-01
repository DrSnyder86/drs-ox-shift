import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useConfig } from '../providers/ConfigProvider';
import './MouseHints.css';

const includesMouse = (mode: string) => mode === 'auto' || mode === 'both' || mode === 'mouse';
const labels = { left: 'Left mouse button', right: 'Right mouse button', wheel: 'Mouse wheel' };

export const useMouseOnly = () => useConfig().config.controlHints === 'mouse';

export function MouseKey({ button }: { button: keyof typeof labels }) {
  const shell = useId();
  const { config } = useConfig();
  if (!includesMouse(config.controlHints)) return null;
  return (
    <svg className="ox-mouse-key" data-button={button} viewBox="0 0 24 30" role="img" aria-label={labels[button]}>
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--mouse-high)" />
          <stop offset="1" stopColor="var(--mouse-low)" />
        </linearGradient>
      </defs>
      <rect x="2" y="1" width="20" height="28" rx="9.5" fill={`url(#${shell})`} stroke="var(--mouse-rim)" strokeWidth="1.25" />
      <path d="M3 14h18M12 1v14" stroke="var(--key-bed)" strokeWidth="1.5" />
      <path className="ox-mouse-key__left" d="M3 13v-2.5C3 5.8 6.2 2.3 11 2v11z" />
      <path className="ox-mouse-key__right" d="M21 13v-2.5C21 5.8 17.8 2.3 13 2v11z" />
      <rect x="9" y="5" width="6" height="11" rx="3" fill="var(--key-bed)" />
      <rect className="ox-mouse-key__wheel" x="10" y="6" width="4" height="9" rx="2" />
      <path d="M6 23q6 7 12 0" fill="none" stroke="var(--key-rim)" />
    </svg>
  );
}

type Props = React.ComponentPropsWithoutRef<'div'> & { scrollSelector: string; mouseAction?: string };

// Keep one desktop legend mounted across key, pointer and wheel input.
export function DesktopHints({ scrollSelector, children, mouseAction = 'Select', ...props }: Props) {
  const { config: { controlHints } } = useConfig();
  const footer = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);

  useLayoutEffect(() => {
    if (!includesMouse(controlHints)) return;
    const content = footer.current?.parentElement?.querySelector<HTMLElement>(scrollSelector);
    if (!content) return;
    // Long alerts can scroll in a surrounding modal instead of the content itself.
    const regions = [content];
    for (let node = content.parentElement; node && node !== document.body; node = node.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(node).overflowY)) regions.push(node);
    }
    const measure = () => setScrollable(regions.some((node) =>
      node.clientHeight > 0 && node.scrollHeight > node.clientHeight + 1 &&
      /auto|scroll/.test(getComputedStyle(node).overflowY)
    ));
    measure();
    // Validation, image loads and scale changes can change overflow without a window resize.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; measure(); });
    });
    regions.forEach((node) => observer.observe(node));
    for (const child of Array.from(content.children)) observer.observe(child);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [controlHints, scrollSelector]);

  return (
    <div ref={footer} {...props}>
      {controlHints === 'mouse' ? <span><MouseKey button="left" /> {mouseAction}</span> : children}
      {includesMouse(controlHints) && scrollable && (
        <span className="ox-scroll-hint" aria-label="Scroll"><MouseKey button="wheel" /><span>Scroll</span></span>
      )}
    </div>
  );
}
