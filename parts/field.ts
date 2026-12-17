// FinMotion: field. A gentle no: when FinUI gives a field a new error, the input shakes its head the way a person does
// and the error arrives under it a moment later. Sent again with the same thing wrong, it shakes its head again.

import { gap, play } from '../lib/motion';
import type { Part } from './part';
import { shake } from './field.plan';

/** A gentle no for any element: it shakes its head, and `error` (if any) arrives a moment later. */
export function refuse(el: Element, error?: Element | null) {
  play(el, shake(8), 'settle', { easing: 'ease-out', fill: 'none' });
  if (!error) return;
  play(
    error,
    [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }],
    'settle',
    { delay: gap('settle', error) * 3, fill: 'backwards' },
  );
}

export const field: Part = {
  name: 'field',
  selector: '.fui-field',
  enhance(box) {
    const errorOf = () => box.querySelector('.fui-field__error');
    let said = errorOf()?.textContent ?? '';
    let refusals = 0;
    const no = (error?: Element | null) => {
      const input = box.querySelector('.fui-field__input');
      if (!input) return;
      refusals += 1;
      refuse(input, error);
    };

    const heard = () => {
      const error = errorOf();
      const says = error?.textContent ?? '';
      if (says === said) return;
      said = says;
      if (says) no(error);
    };
    const watch = new MutationObserver(heard);
    watch.observe(box, { childList: true, characterData: true, subtree: true });

    // The same error said again changes nothing on the page, so the form being sent again is what tells of it.
    const sent = (e: Event) => {
      if (!said || !(e.target as Element).contains(box)) return;
      const before = { said, refusals };
      requestAnimationFrame(() => {
        if (said === before.said && refusals === before.refusals) no();
      });
    };
    document.addEventListener('submit', sent);
    return () => {
      watch.disconnect();
      document.removeEventListener('submit', sent);
    };
  },
};
