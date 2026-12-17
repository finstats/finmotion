// FinMotion: poster, the rules that are not drawing. Pure; tested in its QA.

const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

/** A poster catching the light: with the pointer at (px, py) from its middle (−0.5 to 0.5 across and down), how far it
 *  turns (ry, about its upright) and tips (rx), at most `max` degrees, and where on it the sheen falls (x, y in %). */
export function lean(px: number, py: number, max = 9) {
  const across = clamp(px, -0.5, 0.5);
  const down = clamp(py, -0.5, 0.5);
  return {
    ry: across * 2 * max,
    rx: 0 - down * 2 * max,
    x: (across + 0.5) * 100,
    y: (down + 0.5) * 100,
  };
}
