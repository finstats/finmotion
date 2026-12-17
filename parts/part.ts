// FinMotion: what a part is. It moves one FinUI component: it finds it by FinUI's own classes and moves what FinUI draws.
//
// What is on the page belongs to whoever drew it, and React may draw it again at any moment, halfway through a movement too.
// So a part may play an animation, set an attribute, or add an element of its own; it never removes, replaces or moves an
// element it did not make, never changes a text, and puts no class on one (a changed className rewrites the whole attribute).
// What it needs to know it hears from the page: a click, an attribute changing, a child arriving.

import { whenSeen, type Stop } from '../lib/motion';

export interface Part {
  /** The part's name, and its files': 'stat-tile'. */
  name: string;
  /** What it moves. Where an `fm-` class opts in, the class is in it, and a page may add and take it away as it likes. */
  selector: string;
  /** Called once for every element that matches, when it is on the page. Answers what stops it and takes away what it added. */
  enhance(el: HTMLElement): Stop | void;
}

/** An element of FinMotion's own, to lie beside what FinUI drew. It is drawing only: hidden from assistive technology. */
export function own(className: string) {
  const el = document.createElement('span');
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** Runs `enter` once, the first time what `el` shows is seen, with the elements in it that match `what`: React may put a
 *  chart on the page before it has been measured and drawn, and an empty one has nothing to bring in. */
export function whenDrawn(el: HTMLElement, what: string, enter: (drawn: SVGElement[]) => void): Stop {
  const drawn = () => [...el.querySelectorAll<SVGElement>(what)];
  const seen = () => whenSeen(el, () => enter(drawn()));
  if (drawn().length) return seen();

  let stop: Stop = () => watch.disconnect();
  const watch = new MutationObserver(() => {
    if (!drawn().length) return;
    watch.disconnect();
    stop = seen();
  });
  watch.observe(el, { childList: true, subtree: true });
  return () => stop();
}
