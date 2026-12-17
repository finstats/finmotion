// FinMotion: tabs. FinUI marks the chosen tab with an edge of its own; FinMotion lays one line under the row instead and
// moves it like an inchworm when another tab is chosen: the edge it goes towards leads, the other follows.

import { gap, play } from '../lib/motion';
import { own, type Part } from './part';
import { inchworm, under } from './tabs.plan';

export const tabs: Part = {
  name: 'tabs',
  selector: '.fui-tabs__list',
  enhance(row) {
    const line = own('fm-tabs__line');
    let chosen: HTMLElement | null = null;

    const edgesOf = (el: HTMLElement) => under({ left: el.offsetLeft, width: el.offsetWidth }, row.clientWidth);
    const inch = (to: ReturnType<typeof under>) => {
      const from = edgesOf(line);
      const plan = inchworm(from.left, to.left);
      if (!plan) return;
      for (const edge of ['left', 'right'] as const) {
        const { spring, lag } = plan[edge];
        play(line, [{ [edge]: `${from[edge]}px` }, { [edge]: `${to[edge]}px` }], spring, { delay: lag ? gap('snap', line) * 2 : 0, fill: 'backwards' });
      }
    };
    // Under the chosen tab: there by a movement when another was chosen, and at once when the row was laid out again.
    const follow = () => {
      const tab = row.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!tab?.offsetWidth) return;
      if (line.parentNode !== row) row.append(line);
      row.dataset.fmLined = '';
      const to = edgesOf(tab);
      if (chosen && chosen !== tab) inch(to);
      chosen = tab;
      line.style.left = `${to.left}px`;
      line.style.right = `${to.right}px`;
    };

    follow();
    const watch = new MutationObserver(follow);
    watch.observe(row, { attributes: true, attributeFilter: ['aria-selected'], childList: true, characterData: true, subtree: true });
    const sized = new ResizeObserver(follow);
    sized.observe(row);
    return () => {
      watch.disconnect();
      sized.disconnect();
      line.remove();
      delete row.dataset.fmLined;
    };
  },
};
