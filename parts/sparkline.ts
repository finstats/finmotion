// FinMotion: sparkline. The first time it is seen it is drawn in, and the last value lands as its dot. Given other values it
// bends from the shape it had to the new one, and the dot travels with it.

import { morph, morphPath, redrawn } from '../lib/morph';
import { pen, play, spring } from '../lib/motion';
import { whenDrawn, type Part } from './part';

export const sparkline: Part = {
  name: 'sparkline',
  selector: 'svg.fui-sparkline',
  enhance(svg) {
    const bending = redrawn(svg, '.fui-sparkline__line, .fui-sparkline__area, .fui-sparkline__now', ['d', 'cx', 'cy'], (el, before) => {
      if (before.has('d')) morphPath(el, before.get('d'));
      for (const at of ['cx', 'cy']) {
        if (before.has(at)) morph(el, at, `${before.get(at)}px`, `${el.getAttribute(at)}px`);
      }
    });
    const drawing = whenDrawn(svg, '.fui-sparkline__line', (lines) => {
      const { duration } = spring('settle', svg);
      const wash = svg.querySelector('.fui-sparkline__area');
      const now = svg.querySelector('.fui-sparkline__now');
      for (const line of lines) pen(line, 'settle');
      if (wash) play(wash, [{ opacity: 0 }, { opacity: 1 }], 'settle', { delay: duration * 0.3, fill: 'backwards' });
      if (now) play(now, [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], 'drift', { delay: duration * 0.5, fill: 'backwards' });
    });
    return () => {
      bending();
      drawing();
    };
  },
};
