// FinMotion: the springs. Pure: no page, no style. Each spring is physics (a stiffness and a damping) simulated once and
// compiled to what CSS understands, a linear() curve and how long it takes to rest. springs.css carries the result (a
// test holds the two together), so a transition, a keyframe and a script all move on the same four feelings.

export interface Spring {
  stiffness: number;
  damping: number;
  mass?: number;
}

export type SpringName = 'settle' | 'snap' | 'drift' | 'glide';

/** FinMotion's four springs: each a feeling, named, the same everywhere. */
export const SPRINGS: Record<SpringName, Spring & { line: string }> = {
  settle: { stiffness: 170, damping: 26, line: 'The default: arrives quickly and rests without a wobble you could name.' },
  snap: { stiffness: 380, damping: 30, line: 'For what the hand does: toggles, presses, a knob meeting its end.' },
  drift: { stiffness: 110, damping: 13, line: 'For what lands: a card dealt, a stamp, a bookmark falling into place.' },
  glide: { stiffness: 90, damping: 22, line: 'For the large and the slow: sheets, pages, a morph across the screen.' },
};

/** A damped spring from 0 to 1, simulated at 120 Hz until it rests: its samples and how long it took. */
export function simulate({ stiffness, damping, mass = 1 }: Spring) {
  const dt = 1 / 120;
  const samples: number[] = [];
  let x = 0;
  let v = 0;
  let t = 0;
  // What is left once it is this close and this slow is a tail nobody sees.
  const rests = () => Math.abs(x - 1) < 0.002 && Math.abs(v) < 0.02;
  do {
    v += ((-stiffness * (x - 1) - damping * v) / mass) * dt;
    x += v * dt;
    t += dt;
    samples.push(x);
  } while (!rests() && t <= 3);
  return { samples, ms: Math.round(t * 1000) };
}

/** A spring as CSS: linear() with enough points to keep its overshoot, and its duration in ms. */
export function springOf(spec: Spring) {
  const { samples, ms } = simulate(spec);
  const points = 48;
  const curve = [0];
  for (let i = 1; i < points; i++) {
    // Evenly in time: between two samples, not the one below.
    const at = (i / points) * (samples.length - 1);
    const low = samples[Math.floor(at)]!;
    const high = samples[Math.ceil(at)]!;
    const value = low + (high - low) * (at % 1);
    curve.push(Number(value.toFixed(4)));
  }
  curve.push(1);
  return { curve: `linear(${curve.join(', ')})`, ms, samples };
}

/** One step of a spring chasing a target: the next position and velocity after `dt` seconds. A follower steps this every
 *  frame, so a new target bends a movement in flight instead of waiting for it to end. */
export function step({ stiffness, damping, mass = 1 }: Spring, x: number, v: number, goal: number, dt: number): [x: number, v: number] {
  const most = 1 / 240;
  for (let left = dt; left > 0; left -= most) {
    const h = Math.min(left, most);
    v += ((-stiffness * (x - goal) - damping * v) / mass) * h;
    x += v * h;
  }
  return [x, v];
}
