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
  play(el, [{ [property]: start }, { [property]: to }], name, { id, fill: 'none' });
}
