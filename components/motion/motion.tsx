import { useLayoutEffect, type ReactNode } from 'react';
import { motion, PARTS, type Part } from '../../parts';

export * from '../../lib/motion';
export { motion, PARTS, type Part };

export interface MotionProps {
  /** The parts to wear: all of them, unless said. `PARTS.filter((part) => part.name !== 'toast')` leaves one out. */
  parts?: Part[];
  children?: ReactNode;
}

/** Moves the FinUI components on the page, for as long as it is there: render it once, around the app or beside it. What
 *  a portal draws moves too. */
export function Motion({ parts = PARTS, children }: MotionProps) {
  // The same parts in a new array are the same parts: a list written in the page is a new one at every render.
  const worn = parts.map((part) => part.name).join(' ');

  useLayoutEffect(() => motion(document.body, { parts }), [worn]);

  return <>{children}</>;
}
