// FinMotion: how things move, from script, on the same four springs CSS moves on (--spring-settle, -snap, -drift,
// -glide in springs.css), read from the page, so FinUI's Motion choice and the device's reduced motion reach a script
// exactly as they reach a transition. Nothing here moves by itself; a part or a component asks.

import { SPRINGS, step, type SpringName } from './springs';

export { SPRINGS, type SpringName };

/** What Element.animate takes to move on a spring. */
export interface Timing {
  duration: number;
  easing: string;
}

/** Stops what was started. */
export type Stop = () => void;

const REDUCED = '(prefers-reduced-motion: reduce)';
const reducedHere = () => typeof matchMedia === 'function' && matchMedia(REDUCED).matches;

/** A CSS time ("0.43s", "150ms") in ms. */
function milliseconds(time: string) {
  const n = parseFloat(time);
  if (!Number.isFinite(n)) return 0;
  return time.trim().endsWith('ms') ? n : n * 1000;
}

// ---- the pace, and a spring as it stands

/** What FinUI's Motion choice says, as a pace for every spring: its --ease against the 150 ms FinUI ships with (Quick is
 *  quicker, Slow slower, Off 0). Under no FinUI at all, FinMotion keeps its own pace, 1. */
export function paceOf(ease: string) {
  const [time] = ease.trim().split(/\s+/);
  return time ? milliseconds(time) / 150 : 1;
}

/** Sets the page's pace from FinUI's --ease: every spring's time is multiplied by it (springs.css). */
export function pace(root: HTMLElement = document.documentElement) {
  root.style.setProperty('--fm-pace', String(paceOf(getComputedStyle(root).getPropertyValue('--ease'))));
}

/** What leaves gets out of the way: a third of its spring's time, on a curve that starts slowly and ends fast. */
const LEAVE = { part: 1 / 3, easing: 'cubic-bezier(.4, 0, 1, 1)' };

/** A spring's timing as `style` (a computed style) gives it. Still (duration 0) when the preset's Motion is Off or the
 *  device asks for reduced motion. `leaving`: the same spring for something on its way out. */
export function timing(
  style: Pick<CSSStyleDeclaration, 'getPropertyValue'>,
  name: SpringName,
  { reduced = false, leaving = false } = {},
): Timing {
  if (!SPRINGS[name]) throw new Error(`FinMotion has no spring called ${name}`);
  const full = reduced ? 0 : milliseconds(style.getPropertyValue(`--spring-${name}-dur`));
  if (leaving) return { duration: Math.round(full * LEAVE.part), easing: LEAVE.easing };
  return { duration: Math.round(full), easing: style.getPropertyValue(`--spring-${name}-curve`).trim() || 'ease' };
}

/** The spring `name` as it stands for `el` (a preset may be scoped to part of a page). An element not yet in the page has
 *  no style to read (it would read as still), so the page's own springs stand in for it. */
export function spring(name: SpringName = 'settle', el: Element = document.documentElement, { leaving = false } = {}): Timing {
  const from = el.isConnected ? el : document.documentElement;
  return timing(getComputedStyle(from), name, { reduced: reducedHere(), leaving });
}

/** Calls `changed` whenever a spring's time may have: the pace was set again, or the device's reduced motion changed. */
export function onPace(changed: () => void): Stop {
  const root = document.documentElement;
  const paced = new MutationObserver(changed);
  paced.observe(root, { attributes: true, attributeFilter: ['style'] });
  const reduced = matchMedia(REDUCED);
  reduced.addEventListener('change', changed);
  return () => {
    paced.disconnect();
    reduced.removeEventListener('change', changed);
  };
}

/** The time between one thing and the next of a row arriving one after another, on `name`. */
export const gap = (name: SpringName = 'snap', el?: Element) => spring(name, el).duration / 24;

/** Nothing should move: reduced motion, or Motion: Off. */
export const still = (el?: Element) => spring('settle', el).duration === 0;

// ---- one movement

export interface PlayOptions extends KeyframeAnimationOptions {
  /** On its way out: a third of the spring, speeding up. */
  leaving?: boolean;
}

/** Plays keyframes on `el` on a spring and answers the Animation. Still, it is a jump to the last frame. Play an element
 *  once it is in the page: one not yet placed has no style to read its spring from. */
export function play(el: Element, frames: Keyframe[], name: SpringName = 'settle', { leaving, ...options }: PlayOptions = {}) {
  return el.animate(frames, { ...spring(name, el, { leaving }), fill: 'both', ...options });
}

/** Resolves when `a` has finished or been cancelled, or after its time and a little more: an animation that never runs (a
 *  hidden tab) still lets what waits on it go on. */
export function ended(a: Animation) {
  const ms = Number(a.effect?.getComputedTiming().endTime ?? 0);
  return Promise.race([
    a.finished.then(() => {}, () => {}),
    new Promise<void>((resolve) => setTimeout(resolve, ms + 80)),
  ]);
}

/** Every animation under `el` cancelled, so a replay starts from rest rather than on top of one in flight. */
export function settle(el: Element) {
  for (const a of el.getAnimations({ subtree: true })) a.cancel();
}

/** Draws `path` (in the page) in from its start, as a pen would, on `name`. */
export function pen(path: SVGElement, name: SpringName = 'glide', options: PlayOptions = {}) {
  path.setAttribute('pathLength', '1');
  const drawn = play(
    path,
    [{ strokeDasharray: '1 1', strokeDashoffset: '1' }, { strokeDasharray: '1 1', strokeDashoffset: '0' }],
    name,
    { fill: 'none', ...options },
  );
  // Only for the stroke: left on, it would stretch dashes the path is given later.
  ended(drawn).then(() => path.removeAttribute('pathLength'));
  return drawn;
}

// ---- what follows a target

/** Values chasing a target on a spring. */
export interface Follower<V> {
  /** Chase `target`, on another spring if one is named. */
  to(target: Partial<V>, name?: SpringName): void;
  /** Be there at once. */
  jump(values?: Partial<V>): void;
  stop(): void;
  now(): V;
}

/** Values that chase a target on a spring, stepped every frame: a new target bends the movement in flight rather than
 *  waiting for an animation to end, which is what a pointer needs. `apply(values)` paints; it is called on every frame. */
export function follower<V extends Record<string, number>>(start: V, apply: (values: V) => void, name: SpringName = 'settle'): Follower<V> {
  const keys: (keyof V)[] = Object.keys(start);
  const at: V = { ...start };
  const goal: V = { ...start };
  const speed = new Map(keys.map((k) => [k, 0]));
  let spec = SPRINGS[name];
  let raf = 0;
  let last = 0;

  const rest = () => {
    Object.assign(at, goal);
    for (const k of keys) speed.set(k, 0);
  };
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    let moving = false;
    for (const k of keys) {
      const [x, v] = step(spec, at[k]!, speed.get(k)!, goal[k]!, dt);
      at[k] = x as V[keyof V];
      speed.set(k, v);
      if (Math.abs(x - goal[k]!) > 0.01 || Math.abs(v) > 0.01) moving = true;
    }
    if (!moving) rest();
    apply({ ...at });
    raf = moving ? requestAnimationFrame(frame) : 0;
  };
  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  return {
    to(target, next) {
      Object.assign(goal, target);
      if (next) spec = SPRINGS[next];
      if (still()) {
        halt();
        rest();
        apply({ ...at });
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    jump(values) {
      halt();
      Object.assign(goal, values);
      rest();
      apply({ ...at });
    },
    stop: halt,
    now: () => ({ ...at }),
  };
}

// ---- what changes places

/** The first half of a FLIP: notes where `els` stand now, and answers a function that, called once they have moved (a
 *  list sorted, a row taken out), plays each from where it was to where it is, on `name`. */
export function noted(els: Iterable<Element>, name: SpringName = 'settle') {
  const before = [...els].map((el) => ({ el, was: el.getBoundingClientRect() }));
  return () => before.flatMap(({ el, was }) => {
    if (!el.isConnected) return [];
    const is = el.getBoundingClientRect();
    const dx = was.left - is.left;
    const dy = was.top - is.top;
    if (!dx && !dy) return [];
    return [play(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], name, { fill: 'none' })];
  });
}

/** Moves `els` from where they are to where `change()` puts them (First, Last, Invert, Play): a list re-sorted, a row
 *  making room. What `change()` adds is left to appear; what it removes is not followed. React draws a change later than it
 *  is asked for, so there it is `flip(els, () => flushSync(() => setOrder(next)))`, or `<Flip>`. */
export function flip(els: Iterable<Element>, change: () => void, name: SpringName = 'settle') {
  const go = noted(els, name);
  change();
  return go();
}

interface Place {
  left: number;
  top: number;
}

/** How far a movement in flight, if there is one, has `el` from its place. */
function offBy(el: Element): Place {
  if (!el.getAnimations().length) return { left: 0, top: 0 };
  const { transform } = getComputedStyle(el);
  if (transform === 'none') return { left: 0, top: 0 };
  const { m41, m42 } = new DOMMatrixReadOnly(transform);
  return { left: m41, top: m42 };
}

export interface RearrangedOptions {
  name?: SpringName;
  /** The most children moved rather than jumped. */
  most?: number;
  /** Move them only when their order changed, and not when one came or went. */
  order?: boolean;
}

/** Moves `parent`'s children whenever whoever draws them (React, say) puts them in other places: each goes from where it
 *  was, on its spring. The page tells of a change once it is done, so where each child stands is noted after every change
 *  and every time the list is resized, as its place in the list, which neither scrolling nor a movement in flight changes. */
export function rearranged(parent: HTMLElement, { name = 'settle', most = Infinity, order = false }: RearrangedOptions = {}): Stop {
  let places = new Map<HTMLElement, Place>();

  const note = () => {
    const children = [...parent.children] as HTMLElement[];
    const followed = children.length <= most ? children.filter((el) => el.offsetParent) : [];   // one hidden has no place
    places = new Map(followed.map((el) => [el, { left: el.offsetLeft, top: el.offsetTop }]));
  };
  const reordered = (before: Map<HTMLElement, Place>) => {
    const stayed = [...before.keys()].filter((el) => places.has(el));
    const now = [...places.keys()].filter((el) => before.has(el));
    return stayed.some((el, i) => el !== now[i]);
  };
  const changed = () => {
    const before = places;
    note();
    if (still(parent) || (order && !reordered(before))) return;
    // Read every place, then write: a movement started between two reads would lay the page out again for each child.
    const moves = [...places].flatMap(([el, is]) => {
      const was = before.get(el);
      if (!was) return [];
      const off = offBy(el);
      const dx = was.left + off.left - is.left;
      const dy = was.top + off.top - is.top;
      return dx || dy ? [{ el, dx, dy }] : [];
    });
    for (const { el, dx, dy } of moves) {
      play(el, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], name, { fill: 'none' });
    }
  };

  note();
  const children = new MutationObserver(changed);
  children.observe(parent, { childList: true });
  const sized = new ResizeObserver(note);
  sized.observe(parent);
  return () => {
    children.disconnect();
    sized.disconnect();
  };
}

// ---- what arrives

export interface DealOptions {
  name?: SpringName;
  /** The time between one and the next, in ms: a little of the spring, unless said. */
  every?: number;
  /** How far below its place each starts, in px. */
  rise?: number;
}

/** Deals `els` in one after another, like cards onto a table: each rises a little and arrives on `name`. */
export function deal(els: Iterable<Element>, { name = 'drift', every, rise = 10 }: DealOptions = {}) {
  const list = [...els];
  const between = every ?? gap(name, list[0]) * 2;
  const frames = [{ opacity: 0, transform: `translateY(${rise}px)` }, { opacity: 1, transform: 'none' }];
  return list.map((el, i) => play(el, frames, name, { delay: i * between, fill: 'backwards' }));
}

/** Is any of `el` in the window now? */
function inWindow(el: Element) {
  const { top, right, bottom, left, width, height } = el.getBoundingClientRect();
  return width > 0 && height > 0 && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
}

/** Runs `enter()` once, the first time `el` comes into view (a chart drawing itself, a number rolling up), and never
 *  when nothing should move. A page that draws something far below is not spent on an entrance nobody saw. What is in view
 *  already enters at once, before it is painted whole. Answers a function that stops waiting, or what `enter` started if it
 *  answered how. */
export function whenSeen(el: Element, enter: () => Stop | void): Stop {
  let stop: Stop | void;
  if (still(el)) return () => {};
  if (inWindow(el)) {
    stop = enter();
  } else {
    const watch = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watch.disconnect();
      stop = still(el) ? undefined : enter();
    });
    watch.observe(el);
    stop = () => watch.disconnect();
  }
  return () => stop?.();
}
