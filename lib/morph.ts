// FinMotion: morph. What FinUI draws again with other values goes there from what it showed, rather than being swapped for
// it: a cell's colour, a bar's length, a line's bend. FinUI draws the new values at once and stays the page's; a morph only
// plays the way there over them, so a redraw halfway loses nothing, and with reduced motion nothing is played.

import { play, still, type SpringName, type Stop } from './motion';

/** What an element's attributes said before a redraw changed them. */
export type Before = ReadonlyMap<string, string | null>;

/** Calls `changed` once for each element under `root` that matches `selector` and whose `attributes` a redraw changed, with
 *  what they said before. One set back within the same redraw has not changed. */
export function redrawn(root: Element, selector: string, attributes: string[], changed: (el: Element, before: Before) => void): Stop {
  const watch = new MutationObserver((records) => {
    const seen = new Map<Element, Map<string, string | null>>();
    for (const { target, attributeName, oldValue } of records) {
      const el = target as Element;
      if (!attributeName || !el.matches(selector)) continue;
      const before = seen.get(el) ?? new Map<string, string | null>();
      if (!before.has(attributeName)) before.set(attributeName, oldValue);
      seen.set(el, before);
    }
    for (const [el, before] of seen) {
      if ([...before].some(([name, was]) => el.getAttribute(name) !== was)) changed(el, before);
    }
  });
  watch.observe(root, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: attributes });
  return () => watch.disconnect();
}

/** A property as the text of a `style` attribute says it: `var(--heat-3)` of `fill: var(--heat-3)`. Read through the
 *  CSSOM: a page whose policy refuses inline styles (style-src 'self') refuses a style attribute set as text. */
export function styled(text: string | null | undefined, property: string): string {
  const probe = document.createElement('i');
  probe.style.cssText = text ?? '';
  return probe.style.getPropertyValue(property);
}

/** Plays a CSS property of `el` from `from` to `to` on a spring. One already on its way there starts from where it is now,
 *  so a value that changes again midway turns without a jump. */
export function morph(el: Element, property: string, from: string, to: string, name: SpringName = 'glide') {
  const id = `fm-morph-${property}`;
  const going = el.getAnimations().filter((a) => a.id === id);
  const start = going.length ? getComputedStyle(el).getPropertyValue(property) : from;
  for (const a of going) a.cancel();
  if (!start || !to || start === to || still(el)) return;
  // A keyframe names a property as script does (flexGrow); the stylesheet's name is read above (flex-grow).
  const key = property.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  play(el, [{ [key]: start }, { [key]: to }], name, { id, fill: 'none' });
}

type Point = [x: number, y: number];

/** The corners of a path drawn of straight pieces (M and L), or null for one with curves. */
function corners(d: string): Point[] | null {
  if (/[^MLml\d\s.,eE+-]/.test(d)) return null;
  const n = (d.match(/-?\d*\.?\d+(?:e[+-]?\d+)?/gi) ?? []).map(Number);
  if (!n.length || n.length % 2) return null;
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i]!, n[2 * i + 1]!]);
}

/** The height of a line of straight pieces at `x`; past its ends it stays level. */
function heightAt(points: Point[], x: number): number {
  const i = points.findIndex(([at]) => at >= x);
  if (i < 0) return points[points.length - 1]![1];
  const [toX, toY] = points[i]!, [fromX, fromY] = points[Math.max(0, i - 1)]!;
  return toX === fromX ? toY : fromY + ((toY - fromY) * (x - fromX)) / (toX - fromX);
}

const written = (points: Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${+x.toFixed(2)} ${+y.toFixed(2)}`).join('');

/** Two lines from left to right (a sparkline's, a line chart's, and the wash under one, closed by Z) as two paths of the
 *  same corners, so that one can become the other: each is read at every corner either has. Null when they cannot be. */
export function bend(from: string, to: string): [from: string, to: string] | null {
  const closed = /Z\s*$/i;
  if (closed.test(from) !== closed.test(to)) return null;
  const shut = closed.test(to);
  const a = corners(from.replace(closed, '')), b = corners(to.replace(closed, ''));
  if (!a || !b) return null;
  // A wash's last two corners are its floor: they stay corners of their own.
  const [lineA, floorA] = shut ? [a.slice(0, -2), a.slice(-2)] : [a, []];
  const [lineB, floorB] = shut ? [b.slice(0, -2), b.slice(-2)] : [b, []];
  if (!lineA.length || !lineB.length) return null;
  const xs = [...new Set([...lineA, ...lineB].map(([x]) => x))].sort((p, q) => p - q);
  const at = (line: Point[], floor: Point[]) => written([...xs.map((x): Point => [x, heightAt(line, x)]), ...floor]) + (shut ? 'Z' : '');
  return [at(lineA, floorA), at(lineB, floorB)];
}

/** Plays a path from the shape it had to the one it has, bent through common corners; one already on its way starts again
 *  from its old shape. */
export function morphPath(el: Element, from: string | null | undefined, name: SpringName = 'glide') {
  const to = el.getAttribute('d');
  for (const a of el.getAnimations().filter((x) => x.id === 'fm-morph-d')) a.cancel();
  if (!from || !to || from === to || still(el)) return;
  const way = bend(from, to);
  if (way) play(el, [{ d: `path("${way[0]}")` }, { d: `path("${way[1]}")` }], name, { id: 'fm-morph-d', fill: 'none' });
}
