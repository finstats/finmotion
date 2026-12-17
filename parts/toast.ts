// FinMotion: toast. FinUI's notices are held like a hand of cards: piled, the newest in front and the older ones peeking
// out behind it, smaller and fainter; pointed at or focused, the hand fans open so each can be read. A notice that arrives
// rises into the pile; one dismissed drops away while the pile closes up.

import { ended, gap, play } from '../lib/motion';
import type { Part } from './part';
import { pose } from './toast.plan';

/** What a card is laid with, and given back when it is let go. */
function release(card: HTMLElement) {
  for (const property of ['transform', 'opacity', 'z-index']) card.style.removeProperty(property);
  card.inert = false;
}

export const toast: Part = {
  name: 'toast',
  selector: '.fui-toast__region',
  enhance(region) {
    const laid = new Set<HTMLElement>();
    let open = false;
    let closing = 0;

    const cards = () => ([...region.children] as HTMLElement[]).filter((el) => el.matches('.fui-toast:not(.fm-toast--leaving)'));

    /** Each card moves from wherever it stands now to where the hand puts it; a new one rises from below. */
    const lay = () => {
      const hand = cards();
      const poses = pose(hand.map((card) => card.offsetHeight), open);
      hand.forEach((card, i) => {
        const { y, z, angle, scale, opacity } = poses[i]!;
        const { transform: wasAt, opacity: wasSeen } = getComputedStyle(card);
        const from = laid.has(card) ? { transform: wasAt, opacity: wasSeen } : { transform: 'translateY(46px)', opacity: '0' };
        const to = { transform: `translateY(${y}px) rotate(${angle}deg) scale(${scale})`, opacity: String(opacity) };
        laid.add(card);
        for (const flight of card.getAnimations()) flight.cancel();
        Object.assign(card.style, to, { zIndex: String(z) });
        card.inert = !open && i > 0;
        play(card, [from, to], 'settle', { fill: 'none' });
      });
    };
    const fan = (next: boolean) => {
      clearTimeout(closing);
      if (open === next) return;
      open = next;
      lay();
    };
    // Between two fanned cards is the page: a moment's grace, or crossing the gap would close the hand under the pointer.
    const close = () => {
      clearTimeout(closing);
      closing = window.setTimeout(() => {
        if (!region.matches(':focus-within')) fan(false);
      }, gap('settle', region) * 5);
    };
    // A card's own comings and goings, heard here on their way down to it; what is inside a card is the card.
    const ofCard = ({ target }: Event) => target === region || (target as Element).parentNode === region;
    const reach = (e: Event) => {
      if (ofCard(e)) fan(true);
    };
    const leave = (e: Event) => {
      if (ofCard(e)) close();
    };
    const focused = () => fan(true);

    /** A card FinUI took away leaves as a copy of itself, dropping out of the pile. */
    const drop = (card: HTMLElement) => {
      const ghost = card.cloneNode(true) as HTMLElement;
      ghost.classList.add('fm-toast--leaving');
      ghost.inert = true;
      ghost.setAttribute('aria-hidden', 'true');
      region.append(ghost);
      const away = play(ghost, [{ opacity: card.style.opacity || '1' }, { opacity: 0, translate: '0 12px' }], 'snap', { leaving: true });
      ended(away).then(() => ghost.remove());
    };

    const changed = () => {
      const gone = [...laid].filter((card) => !region.contains(card));
      const came = cards().some((card) => !laid.has(card));
      if (!gone.length && !came) return;   // only a copy on its way out
      for (const card of gone) {
        laid.delete(card);
        drop(card);
      }
      if (!cards().length) open = false;
      lay();
    };

    lay();
    const watch = new MutationObserver(changed);
    watch.observe(region, { childList: true });
    region.addEventListener('pointerenter', reach, true);
    region.addEventListener('pointerleave', leave, true);
    region.addEventListener('focusin', focused);
    region.addEventListener('focusout', close);
    return () => {
      watch.disconnect();
      clearTimeout(closing);
      region.removeEventListener('pointerenter', reach, true);
      region.removeEventListener('pointerleave', leave, true);
      region.removeEventListener('focusin', focused);
      region.removeEventListener('focusout', close);
      for (const card of laid) release(card);
    };
  },
};
