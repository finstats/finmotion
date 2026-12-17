// FinMotion: moving from a component of your own, on the four springs. Each hook is one of lib/motion.ts' functions, tied to
// the component: it stops when the component goes.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { follower, onPace, play, spring, whenSeen, type Follower, type PlayOptions, type SpringName, type Stop, type Timing } from '../../lib/motion';

/** An element to move, and the function that moves it: `const [card, play] = usePlay<HTMLDivElement>()`, then
 *  `play([{ scale: 0.9 }, { scale: 1 }], 'snap')`. It answers the Animation. */
export function usePlay<E extends Element>() {
  const ref = useRef<E>(null);
  const playIt = useCallback((frames: Keyframe[], name?: SpringName, options?: PlayOptions) => {
    if (ref.current) return play(ref.current, frames, name, options);
  }, []);
  return [ref, playIt] as const;
}

/** Every spring where there is no page to read one from: on a server. */
const STILL = JSON.stringify({ duration: 0, easing: 'ease' } satisfies Timing);

/** A spring as it stands on the page, `{ duration, easing }`, for what is timed outside CSS: drawn again when the Motion
 *  choice or the device's reduced motion changes it. Its duration is 0 when nothing should move. */
export function useSpring(name: SpringName = 'settle', { leaving = false } = {}) {
  const read = () => JSON.stringify(spring(name, undefined, { leaving }));
  const now = useSyncExternalStore(onPace, read, () => STILL);
  return JSON.parse(now) as Timing;
}

/** Values that chase a target on a spring, for what follows a pointer: `apply` paints them, on every frame and without a
 *  render. `at.to({ x, y })` gives a new target, `at.jump({ x, y })` is there at once. */
export function useFollower<V extends Record<string, number>>(start: V, apply: (values: V) => void, name?: SpringName): Follower<V> {
  const latest = useRef(apply);
  useLayoutEffect(() => {
    latest.current = apply;
  });
  const [chasing] = useState(() => follower(start, (values) => latest.current(values), name));
  useEffect(() => chasing.stop, [chasing]);
  return chasing;
}

/** Runs `enter(element)` once, the first time the element the ref is on comes into view, and never when nothing should
 *  move. What is in view already enters before it is painted. A function it answers is called when the component goes. */
export function useWhenSeen<E extends Element>(enter: (el: E) => Stop | void): RefObject<E | null> {
  const ref = useRef<E>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) return whenSeen(el, () => enter(el));
  }, []);
  return ref;
}
