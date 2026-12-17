// FinMotion: toast, the rules that are not drawing. Pure; tested in its QA.

/** Where one card of the hand stands. */
export interface Pose {
  /** Its foot's offset in px, upwards negative. */
  y: number;
  z: number;
  angle: number;
  scale: number;
  opacity: number;
}

const round = (n: number, digits: number) => Number(n.toFixed(digits));

/** Where each card of the hand stands (newest first; `heights` in px). Piled, the older ones peek out above the newest,
 *  smaller and fainter; fanned (`open`), each stands clear of the one in front by `gap`, turned a little, as cards held in
 *  a hand. */
export function pose(heights: number[], open: boolean, gap = 8): Pose[] {
  const count = heights.length;
  const middle = (count - 1) / 2;
  let foot = 0;
  return heights.map((height, i) => {
    const y = foot;
    foot -= height + gap;
    const z = count - i;
    if (open) return { y, z, angle: count > 1 ? round((i - middle) * -2.5, 2) : 0, scale: 1, opacity: 1 };
    return { y: i ? i * -9 : 0, z, angle: 0, scale: round(1 - i * 0.05, 3), opacity: round(Math.max(0, 1 - i * 0.25), 3) };
  });
}
