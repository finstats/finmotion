// FinMotion: heatmap, the rules that are not drawing. Pure; tested in its QA.

/** A ripple from the cell pressed: every one of `count` cells' distance from cell `at`, in cells, `cols` to a row: its ring. */
export function ripple(at: number, cols: number, count: number) {
  const x0 = at % cols;
  const y0 = Math.floor(at / cols);
  return Array.from({ length: count }, (_, i) => Math.hypot((i % cols) - x0, Math.floor(i / cols) - y0));
}
