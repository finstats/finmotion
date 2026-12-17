// FinMotion: drawer. A bottom sheet is held by its head: down it follows the finger and, let go past half its height or
// flicked, it goes; up it gives like a band. Let go, a spring takes it home from exactly where it was left.

import { ended, play } from '../lib/motion';
import { band, letGo, speed, unband, type Move } from './drawer.plan';
import type { Part } from './part';

/** How far a sheet pulled up past its rest gives, at most. */
const GIVE = 120;

/** Where the sheet stands when the finger has it `pull` px from where it rests. */
const stand = (pull: number) => (pull > 0 ? pull : band(pull, GIVE));
const below = (px: number) => ({ translate: `0 ${px}px` });

export const drawer: Part = {
  name: 'drawer',
  selector: '.fui-drawer--bottom:not(.fui-drawer--held)',
  enhance(sheet) {
    /** The finger that has it: how far it has pulled, from where, and its last moves. */
    let held: { pull: number; from: number; moves: Move[] } | null = null;
    sheet.dataset.fmHeld = '';

    const home = (from: string) => play(sheet, [{ translate: from }, { translate: '0 0' }], 'drift', { fill: 'none' });

    /** Away, and then FinUI's own close (its ×). A page that keeps it open after all gets it back. */
    const away = async (from: number) => {
      const going = play(sheet, [below(from), { translate: '0 100%' }], 'glide', { leaving: true });
      await ended(going);
      sheet.querySelector<HTMLElement>('.fui-modal__close')?.click();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!sheet.isConnected || sheet.closest('.is-closing')) return;
        going.cancel();
        home('0 100%');
      }));
    };

    const down = (e: PointerEvent) => {
      const at = e.target as Element;
      const head = at.closest('.fui-modal__head');
      if (!head || e.button || at.closest('button, a, input')) return;
      // Caught mid-spring, its entrance or its way home: the finger has it now, from where it is.
      const standing = parseFloat(getComputedStyle(sheet).translate.split(' ')[1] ?? '') || 0;
      for (const flight of sheet.getAnimations()) flight.cancel();
      const pull = standing > 0 ? standing : unband(standing, GIVE);
      held = { pull, from: e.clientY - pull, moves: [{ y: e.clientY, t: e.timeStamp }] };
      sheet.style.translate = `0 ${stand(pull)}px`;
      try {
        head.setPointerCapture(e.pointerId);
      } catch { /* the pointer is gone already */ }
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      held.pull = e.clientY - held.from;
      held.moves.push({ y: e.clientY, t: e.timeStamp });
      sheet.style.translate = `0 ${stand(held.pull)}px`;
    };
    const up = (e: PointerEvent) => {
      if (!held) return;
      const { pull, moves } = held;
      held = null;
      sheet.style.translate = '';
      const from = stand(pull);
      if (!from) return;   // only pressed
      // A touch the browser took (pointercancel) is nobody letting go: home.
      const goes = e.type !== 'pointercancel' && letGo(pull, sheet.offsetHeight, speed(moves, e.timeStamp)) === 'close';
      if (goes) away(from);
      else home(`0 ${from}px`);
    };

    sheet.addEventListener('pointerdown', down);
    sheet.addEventListener('pointermove', move);
    sheet.addEventListener('pointerup', up);
    sheet.addEventListener('pointercancel', up);
    return () => {
      sheet.removeEventListener('pointerdown', down);
      sheet.removeEventListener('pointermove', move);
      sheet.removeEventListener('pointerup', up);
      sheet.removeEventListener('pointercancel', up);
      sheet.style.translate = '';
      delete sheet.dataset.fmHeld;
    };
  },
};
