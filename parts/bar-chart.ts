// FinMotion: bar-chart. The first time a bar chart is seen, its columns rise from the axis one after another and overshoot
// a hair before resting.

import { play, spring } from '../lib/motion';
import { whenDrawn, type Part } from './part';

export const barChart: Part = {
  name: 'bar-chart',
  selector: '.fui-bar-chart__box',
  enhance(box) {
    return whenDrawn(box, '.fui-chart__bar-group', (columns) => {
      const half = spring('drift', box).duration / 2;
      columns.forEach((column, i) => {
        play(column, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 'drift', { delay: (i / columns.length) * half, fill: 'backwards' });
      });
    });
  },
};
