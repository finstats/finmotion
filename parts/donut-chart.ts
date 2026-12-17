// FinMotion: donut-chart. The first time a donut is seen it is poured round from the top, one share after another, the
// largest first and longest, through a conic mask (donut-chart.css), whole at rest. The shares are read from how FinUI
// drew the slices.

import { play, spring } from '../lib/motion';
import { pour, shares } from './donut-chart.plan';
import { whenDrawn, type Part } from './part';

/** How much of the ring shows (--fm-poured, 0 to 1) as each share arrives. */
function pouring(parts: number[]): Keyframe[] {
  let poured = 0;
  let reached = 0;
  const arrivals = pour(parts).map(({ start, length }, i) => {
    const last = i === parts.length - 1;
    poured = last ? 1 : Math.min(1, poured + parts[i]!);
    reached = Math.min(1, Math.max(reached, start + length));
    return { '--fm-poured': poured, offset: reached };
  });
  return [{ '--fm-poured': 0, offset: 0 }, ...arrivals];
}

export const donutChart: Part = {
  name: 'donut-chart',
  selector: '.fui-donut-chart__svg',
  enhance(el) {
    return whenDrawn(el, '.fui-chart__bar', (slices) => {
      const svg = el as Element as SVGSVGElement;
      const centre = (svg.viewBox.baseVal?.width || svg.clientWidth) / 2;
      const parts = shares(slices.map((slice) => slice.getAttribute('d') ?? ''), centre);
      play(svg, pouring(parts), 'glide', {
        easing: 'cubic-bezier(.3, .75, .35, 1)',
        duration: spring('glide', svg).duration * 1.4,
        fill: 'none',
      });
    });
  },
};
