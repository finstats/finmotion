// FinMotion: the odometer's roll, for any number on the page whoever drew it: <Odometer> rolls with it, and so do FinUI's
// stat tiles (parts/stat-tile.ts). The text is never touched. Reels are laid over it while it rolls and taken away again,
// so the page may write another number under them at any moment.

import { ended, gap, play, still, type Stop } from '../../lib/motion';
import { reels, type Reel } from './odometer.plan';

/** A reel's place for a digit `v`, from −10 to 19: a roll may go past either end of one round. */
const at = (v: number) => `translateY(calc(${-(v + 10)} * var(--fm-odometer-line)))`;

function column(reel: Reel) {
  const col = document.createElement('span');
  col.className = 'fm-odometer__col';
  col.dataset.char = reel.char;
  if (reel.kind === 'digit') {
    const digits = document.createElement('span');
    digits.className = 'fm-odometer__reel';
    digits.style.transform = at(Number(reel.char));
    col.append(digits);
  }
  return col;
}

/** Rolls the number that `el` says from `from` to what it says now, the rightmost digit quickest and each on its own
 *  spring. Answers a function that ends it at once, the number standing. */
export function roll(el: HTMLElement, from: string): Stop {
  const plan = reels(from, el.textContent ?? '');
  const turning = plan.some((reel) => reel.kind === 'digit' && reel.from !== reel.to);
  if (!turning || still(el)) return () => {};

  const drawn = document.createElement('span');
  drawn.className = 'fm-odometer__reels';
  drawn.setAttribute('aria-hidden', 'true');
  drawn.append(...plan.map(column));
  el.append(drawn);
  el.dataset.fmRolling = '';

  const between = gap('drift', el) * 1.5;
  const rolls = plan.flatMap((reel, i) => {
    if (reel.kind === 'char' || reel.from === reel.to) return [];
    const digits = drawn.children[i]!.firstElementChild!;
    const fromRight = plan.length - 1 - i;
    const frames = [{ transform: at(reel.from) }, { transform: at(reel.to) }];
    return [play(digits, frames, fromRight === 0 ? 'snap' : 'drift', { delay: fromRight * between, fill: 'both' })];
  });

  let over = false;
  const stop = () => {
    if (over) return;
    over = true;
    drawn.remove();
    delete el.dataset.fmRolling;
  };
  Promise.all(rolls.map(ended)).then(stop);
  return stop;
}
