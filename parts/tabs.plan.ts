// FinMotion: tabs, the rules that are not drawing. Pure; tested in its QA.

import type { SpringName } from '../lib/springs';

interface Edge {
  spring: SpringName;
  /** It sets off a moment after the other. */
  lag: boolean;
}

/** An inchworm underline: going from a tab at `from` to one at `to` (their places along the row), the edge on the side it
 *  goes leads on snap and the other follows on settle, a moment later, so the line stretches and gathers rather than
 *  slides. null when it stays. */
export function inchworm(from: number, to: number): { left: Edge; right: Edge } | null {
  if (from === to) return null;
  const lead: Edge = { spring: 'snap', lag: false };
  const trail: Edge = { spring: 'settle', lag: true };
  return to > from ? { left: trail, right: lead } : { left: lead, right: trail };
}

/** Where the line's edges are for it to be under a tab `left` px along its row and `width` wide: `left` and `right` are
 *  measured from a row `seen` px wide as it shows, not from all it scrolls, so `right` is negative under a tab past its end. */
export const under = ({ left, width }: { left: number; width: number }, seen: number) => ({ left, right: seen - left - width });
