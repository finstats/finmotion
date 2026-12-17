// FinMotion: line-chart. The first time a line chart is seen, each line is drawn as a pen would, left to right; the wash
// under it follows, and the last value lands as its dot.

import { pen, play, spring } from '../lib/motion';
import { whenDrawn, type Part } from './part';

export const lineChart: Part = {
  name: 'line-chart',
  selector: '.fui-line-chart__box',
  enhance(box) {
    return whenDrawn(box, '.fui-chart__line', (lines) => {
      const { duration } = spring('glide', box);
      for (const line of lines) pen(line, 'glide');
      for (const wash of box.querySelectorAll('.fui-chart__area')) {
        play(wash, [{ opacity: 0 }, { opacity: 1 }], 'glide', { delay: duration * 0.3, fill: 'backwards' });
      }
      // The end of each line; the crosshair's dots (hidden until pointed at) are not drawn in.
      for (const dot of box.querySelectorAll('.fui-chart__dot:not([visibility])')) {
        play(dot, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], 'drift', { delay: duration * 0.55, fill: 'backwards' });
      }
    });
  },
};
