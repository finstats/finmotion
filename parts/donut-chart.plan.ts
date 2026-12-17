// FinMotion: donut-chart, the rules that are not drawing. Pure; tested in its QA.

const TURN = Math.PI * 2;

/** A donut poured: each share's start and length as parts of one unit of time, one after another, the next starting
 *  before the last has quite settled (at 72% of it), the larger the longer, so a spring's duration stretches the whole. */
export function pour(values: number[]) {
  const sum = values.reduce((total, v) => total + v, 0) || 1;
  let at = 0;
  const raw = values.map((v) => {
    const start = at;
    const length = 0.35 + (v / sum) * 1.5;
    at += length * 0.72;
    return { start, length };
  });
  const end = Math.max(...raw.map(({ start, length }) => start + length));
  return raw.map(({ start, length }) => ({ start: start / end, length: length / end }));
}

/** The shares of a donut as FinUI drew it: each slice path's outer arc (its M point to its first A's end), clockwise from
 *  the top of a ring centred on (c, c), as a part of the whole ring. */
export function shares(paths: string[], c: number) {
  const angle = (x: number, y: number) => (Math.atan2(x - c, c - y) + TURN) % TURN;
  return paths.map((d) => {
    // M x0 y0 A rx ry rotation large sweep x1 y1 …
    const [x0 = 0, y0 = 0, , , , , , x1, y1] = (d.match(/-?[\d.]+/g) ?? []).map(Number);
    if (x1 === undefined || y1 === undefined) return 0;
    const from = angle(x0, y0);
    const to = angle(x1, y1);
    const share = (to > from + 1e-6 ? to - from : to + TURN - from) / TURN;
    return share > 0.999 ? 1 : share;
  });
}
