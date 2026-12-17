// FinMotion: data-table. When a FinUI table is sorted, its rows make room: each moves from where it was to where the sort
// put it, on its own spring. A table marked fm-arrive deals its rows in, one after another, the first time it is seen.

import { deal, rearranged, whenSeen, type Stop } from '../lib/motion';
import type { Part } from './part';

/** The most rows a sort moves rather than jumps: a few hundred moving at once is a blur nobody can follow. */
const MOVED = 150;
/** The most rows dealt in when a table arrives: the ones a screen holds. */
const DEALT = 24;

/** Deals the rows in once there are any: a table may be drawn before what it shows has been fetched. */
function arrive(box: HTMLElement, body: HTMLTableSectionElement): Stop {
  const dealIn = () => whenSeen(box, () => {
    deal([...body.rows].filter((row) => !row.hidden).slice(0, DEALT));
  });
  if (body.rows.length) return dealIn();

  let stop: Stop = () => filled.disconnect();
  const filled = new MutationObserver(() => {
    filled.disconnect();
    stop = dealIn();
  });
  filled.observe(body, { childList: true });
  return () => stop();
}

export const dataTable: Part = {
  name: 'data-table',
  selector: '.fui-data-table__scroll',
  enhance(box) {
    const body = box.querySelector('tbody');
    if (!body) return;
    const stops = [rearranged(body, { most: MOVED, order: true })];
    if (box.classList.contains('fm-arrive')) stops.push(arrive(box, body));
    return () => stops.forEach((stop) => stop());
  },
};
