// FinMotion: drawer, the rules that are not drawing. Pure; tested in its QA.

/** A pull of `d` px past where a sheet can go, as the distance it gives: harder and harder, never as far as `limit`. */
export const band = (d: number, limit: number) => Math.sign(d) * limit * (1 - 1 / ((Math.abs(d) * 0.55) / limit + 1));

/** The pull that gives `b` (band's inverse): a sheet caught mid-spring is dragged on from where it is, not from rest. */
export function unband(b: number, limit: number) {
  const given = Math.min(Math.abs(b), limit * 0.999) / limit;
  return (Math.sign(b) * limit * (1 / (1 - given) - 1)) / 0.55;
}

/** Where a finger was, and when. */
export interface Move {
  y: number;
  t: number;
}

/** How fast a finger was going when it let go at `now`, in px/ms, down positive: over its last tenth of a second, so one
 *  held still first lets go at no speed. */
export function speed(moves: Move[], now: number) {
  const late = moves.filter((move) => now - move.t <= 100);
  const first = late.at(0);
  const last = late.at(-1);
  return first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
}

/** A bottom sheet let go `dy` px below where it rests (moving at `v` px/ms, down positive): 'close' when it was pulled
 *  past half its `height` or flicked down, 'stay' otherwise. Up is never away. */
export function letGo(dy: number, height: number, v: number): 'close' | 'stay' {
  if (v < -0.3) return 'stay';
  const flicked = dy > 24 && v > 0.5;
  return dy > height / 2 || flicked ? 'close' : 'stay';
}
