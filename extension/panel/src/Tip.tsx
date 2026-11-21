// Styled tooltips instead of the browser's `title`: any element with `data-tip` shows one bubble,
// kept inside the narrow side panel. Mounted once (App); screen readers use aria-labels instead.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const GAP = 6;
const EDGE = 8;

export function Tip() {
  const [tip, setTip] = useState<{
    text: string;
    x: number;
    y: number;
    below: boolean;
  } | null>(null);
  const bubble = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer = 0;
    const show = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-tip]') as HTMLElement | null;
      clearTimeout(timer);
      if (!el) return setTip(null);
      const r = el.getBoundingClientRect();
      const below = r.top < 60; // no room above: show under it
      timer = window.setTimeout(
        () =>
          setTip({
            text: el.dataset.tip ?? '',
            x: r.left + r.width / 2,
            y: below ? r.bottom + GAP : r.top - GAP,
            below
          }),
        350
      );
    };
    const hide = () => {
      clearTimeout(timer);
      setTip(null);
    };
    document.addEventListener('pointerover', show);
    document.addEventListener('focusin', show);
    document.addEventListener('pointerdown', hide);
    document.addEventListener('scroll', hide, true);
    return () => {
      document.removeEventListener('pointerover', show);
      document.removeEventListener('focusin', show);
      document.removeEventListener('pointerdown', hide);
      document.removeEventListener('scroll', hide, true);
    };
  }, []);

  // Centre on the element, then slide back inside the panel.
  useLayoutEffect(() => {
    const b = bubble.current;
    if (!b || !tip) return;
    const w = b.offsetWidth;
    b.style.left = `${Math.min(Math.max(EDGE, tip.x - w / 2), window.innerWidth - EDGE - w)}px`;
  }, [tip]);

  if (!tip?.text) return null;
  return (
    <div
      ref={bubble}
      className={`tip${tip.below ? ' below' : ''}`}
      role="presentation"
      style={{
        top: tip.y,
        maxWidth: `min(240px, calc(100vw - ${2 * EDGE}px))`
      }}
    >
      {tip.text}
    </div>
  );
}
