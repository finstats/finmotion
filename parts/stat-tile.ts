// FinMotion: stat-tile. A tile's number rolls like an odometer when it changes, in a tile that stands or in a new one drawn
// under the same label, so you see by how much. A tile marked fm-roll rolls up from zero the first time it is seen.

import { roll } from '../components/motion/odometer.roll';
import { whenSeen, type Stop } from '../lib/motion';
import type { Part } from './part';

/** The last figure each label showed, and the tile that showed it, on this page and the ones before it. */
const shown = new Map<string, { figure: string; by: WeakRef<Element> }>();

/** What a label's tile showed before `tile` took its place. Two tiles of one label side by side are two numbers. */
function shownBefore(label: string, tile: Element) {
  const last = shown.get(label);
  const by = last?.by.deref();
  return by && by !== tile && by.isConnected ? null : last?.figure ?? null;
}

/** The figure a value says, if it is written as text: something else given to the tile (a skeleton, an odometer) is left as it is. */
function figureOf(value: Element) {
  const text = value.textContent ?? '';
  const drawn = [...value.children].some((child) => !child.matches('.fm-odometer__reels'));
  return drawn || !/\d/.test(text) ? null : text;
}

export const statTile: Part = {
  name: 'stat-tile',
  selector: '.fui-stat-tile',
  enhance(tile) {
    let label: string | null = null;
    let figure: string | null = null;
    let fresh = true;
    let stop: Stop = () => {};

    const look = () => {
      const value = tile.querySelector<HTMLElement>('.fui-stat-tile__value');
      const named = tile.querySelector('.fui-stat-tile__label')?.textContent ?? '';
      const now = value && figureOf(value);
      if (now === figure && named === label) return;
      stop();
      if (!now) return;
      const before = named === label && figure ? figure : shownBefore(named, tile);
      label = named;
      figure = now;
      shown.set(named, { figure: now, by: new WeakRef(tile) });

      if (fresh && tile.classList.contains('fm-roll')) stop = whenSeen(value, () => roll(value, now.replace(/\d/g, '0')));
      else if (before && before !== now) stop = roll(value, before);
      fresh = false;
    };

    look();
    const watch = new MutationObserver(look);
    watch.observe(tile, { childList: true, characterData: true, subtree: true });
    return () => {
      watch.disconnect();
      stop();
    };
  },
};
