// FinMotion: toggle. A switch with weight: switched, FinUI's knob is thrown across on snap and stretches on the way.

import { play } from '../lib/motion';
import type { Part } from './part';
import { stretch } from './toggle.plan';

export const toggle: Part = {
  name: 'toggle',
  selector: '.fui-toggle',
  enhance(button) {
    // Heard from aria-checked, not from the click: React says where the knob goes only after the click has been heard.
    const isOn = () => button.getAttribute('aria-checked') === 'true';
    let on = isOn();
    const thrown = () => {
      if (isOn() === on) return;
      on = isOn();
      const knob = button.querySelector<HTMLElement>('.fui-toggle__knob');
      if (!knob) return;
      const travel = button.clientWidth - knob.offsetWidth - 2 * knob.offsetLeft;
      play(knob, stretch(on, travel), 'snap', { fill: 'none' });
    };
    const watch = new MutationObserver(thrown);
    watch.observe(button, { attributes: true, attributeFilter: ['aria-checked'] });
    return () => watch.disconnect();
  },
};
