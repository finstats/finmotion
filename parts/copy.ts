// FinMotion: copy. When FinUI's copy button has copied, its new mark is drawn in one stroke rather than swapped in, and a
// ring spreads from the point pressed (the middle, from the keyboard).

import { ended, pen, play } from '../lib/motion';
import { own, type Part } from './part';

export const copy: Part = {
  name: 'copy',
  selector: '.fui-copy__button',
  enhance(button) {
    let pressed: { x: number; y: number } | null = null;
    const press = (e: MouseEvent) => {
      const box = button.getBoundingClientRect();
      const byPointer = e.detail > 0;
      pressed = byPointer ? { x: e.clientX - box.left, y: e.clientY - box.top } : { x: box.width / 2, y: box.height / 2 };
    };
    button.addEventListener('click', press, true);

    const spread = ({ x, y }: { x: number; y: number }) => {
      const ring = own('fm-copy__ring');
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      button.append(ring);
      const out = play(
        ring,
        [{ transform: 'translate(-50%, -50%) scale(0)', opacity: 0.45 }, { transform: 'translate(-50%, -50%) scale(5)', opacity: 0 }],
        'glide',
        { easing: 'ease-out' },
      );
      ended(out).then(() => ring.remove());
    };
    // FinUI shows another mark when the copy is done (a tick, or a cross): a new icon, or the same one drawn again.
    const markOf = () => button.querySelector('svg[data-icon]');
    let shown = markOf()?.getAttribute('data-icon');
    const marked = () => {
      const mark = markOf();
      const icon = mark?.getAttribute('data-icon');
      if (icon === shown) return;
      shown = icon;
      if (!mark || !pressed || !(icon === 'check' || icon === 'x')) return;
      for (const line of mark.querySelectorAll<SVGElement>('path, polyline, line')) pen(line, 'settle');
      spread(pressed);
      pressed = null;
    };
    const watch = new MutationObserver(marked);
    watch.observe(button, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-icon'] });
    return () => {
      watch.disconnect();
      button.removeEventListener('click', press, true);
    };
  },
};
