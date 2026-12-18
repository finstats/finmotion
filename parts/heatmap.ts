// FinMotion: heatmap. A cell pressed answers like water: the cells around it light and settle in rings, the nearest first.
// Given other values, each cell that changes goes from its old step to its new one.

import { morph, redrawn, styled } from '../lib/morph';
import { gap, play } from '../lib/motion';
import { ripple } from './heatmap.plan';
import type { Part } from './part';

const SWELL: Keyframe[] = [
  { transform: 'none', filter: 'none' },
  { transform: 'scale(1.3)', filter: 'brightness(1.5)', offset: 0.35 },
  { transform: 'none', filter: 'none' },
];

/** Is (x, y) on `cell`, or in the gap around it? */
function holds(cell: Element, x: number, y: number) {
  const { left, right, top, bottom } = cell.getBoundingClientRect();
  return x >= left - 1 && x <= right + 1 && y >= top - 1 && y <= bottom + 1;
}

export const heatmap: Part = {
  name: 'heatmap',
  selector: '.fui-heatmap__box',
  enhance(box) {
    const pressed = (e: PointerEvent) => {
      // Which cell was pressed, and how many make a row, from where FinUI drew them.
      const cells = [...box.querySelectorAll('.fui-heatmap__cell')];
      const at = cells.findIndex((cell) => holds(cell, e.clientX, e.clientY));
      if (at < 0) return;
      const top = cells[0]!.getAttribute('y');
      const cols = cells.filter((cell) => cell.getAttribute('y') === top).length;
      const ring = gap('settle', box) * 1.3;
      const distance = ripple(at, cols, cells.length);
      cells.forEach((cell, i) => play(cell, SWELL, 'settle', { easing: 'ease-out', delay: distance[i]! * ring, fill: 'none' }));
    };
    box.addEventListener('pointerdown', pressed);
    const stop = redrawn(box, '.fui-heatmap__cell', ['style'], (cell, before) => {
      morph(cell, 'fill', styled(before.get('style'), 'fill'), styled(cell.getAttribute('style'), 'fill'));
    });
    return () => {
      box.removeEventListener('pointerdown', pressed);
      stop();
    };
  },
};
