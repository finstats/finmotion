// FinMotion: sparkline. The first time it is seen it is drawn in, and the last value lands as its dot.

import { pen, play, spring } from '../lib/motion';
import { whenDrawn, type Part } from './part';

export const sparkline: Part = {
  name: 'sparkline',
  selector: 'svg.fui-sparkline',
  enhance(svg) {
    return whenDrawn(svg, '.fui-sparkline__line', (lines) => {
      const { duration } = spring('settle', svg);
      const wash = svg.querySelector('.fui-sparkline__area');
      const now = svg.querySelector('.fui-sparkline__now');
      for (const line of lines) pen(line, 'settle');
      if (wash) play(wash, [{ opacity: 0 }, { opacity: 1 }], 'settle', { delay: duration * 0.3, fill: 'backwards' });
      if (now) play(now, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], 'drift', { delay: duration * 0.5, fill: 'backwards' });
    });
  },
};
