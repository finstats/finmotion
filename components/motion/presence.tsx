import { useLayoutEffect, useRef, useState, type HTMLAttributes } from 'react';
import { ended, play } from '../../lib/motion';

export interface PresenceProps extends HTMLAttributes<HTMLDivElement> {
  /** Is it there? */
  show: boolean;
}

/** What comes and goes: it rises in as it arrives, and drops away before it is taken off the page, with what it last said. */
export function Presence({ show, children, ...props }: PresenceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [there, setThere] = useState(show);
  if (show && !there) setThere(true);

  const said = useRef(children);
  useLayoutEffect(() => {
    if (show) said.current = children;
  });

  const wasShown = useRef(show);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || show === wasShown.current) return;
    wasShown.current = show;
    // From wherever it is: it may be called back on its way out.
    const { opacity, translate } = getComputedStyle(el);
    const away = { opacity: 0, translate: '0 12px' };
    const here = { opacity: 1, translate: '0 0' };
    const flights = el.getAnimations();
    const midway = flights.length > 0 && { opacity, translate };
    for (const flight of flights) flight.cancel();
    if (show) {
      play(el, [midway || away, here], 'settle', { fill: 'none' });
      return;
    }

    const leaving = play(el, [midway || here, away], 'snap', { leaving: true });
    let called = false;
    ended(leaving).then(() => {
      if (!called) setThere(false);
    });
    return () => {
      called = true;
    };
  }, [show, there]);

  if (!there && !show) return null;
  return <div {...props} ref={ref} inert={!show}>{show ? children : said.current}</div>;
}
