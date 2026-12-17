// FinMotion: page-header. A FinUI page header marked fm-gathers stays at the top of what scrolls and, tied to the scroll
// and never on a timer, gathers itself in: the title shrinks into a bar, the line under it folds away.

import { gathered } from './page-header.plan';
import type { Part } from './part';

/** How far the page scrolls while a header gathers itself, in px. */
const OVER = 90;

/** What `el` sticks to the top of: the nearest box around it that scrolls, or the page. */
function scrollerOf(el: Element): Element {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);
    if (overflowY !== 'visible' && overflowY !== 'clip') return box;
  }
  return document.scrollingElement ?? document.documentElement;
}

export const pageHeader: Part = {
  name: 'page-header',
  selector: '.fui-page-header.fm-gathers',
  enhance(head) {
    const gather = () => head.style.setProperty('--fm-gathered', String(gathered(scrollerOf(head).scrollTop, OVER)));
    // Whatever scrolls it (the page or a box it sits in) is heard on the way down: a scroll does not bubble.
    const scrolled = ({ target }: Event) => {
      if (target === document || (target as Element).contains(head)) gather();
    };
    gather();
    document.addEventListener('scroll', scrolled, { capture: true, passive: true });
    return () => {
      document.removeEventListener('scroll', scrolled, true);
      head.style.removeProperty('--fm-gathered');
    };
  },
};
