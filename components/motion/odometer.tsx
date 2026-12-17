import { useLayoutEffect, useRef, type HTMLAttributes } from 'react';
import { whenSeen } from '../../lib/motion';
import { roll } from './odometer.roll';

export interface OdometerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number as it is written: "1,284", "3h 20m". A new one rolls. */
  value: string | number;
  /** Rolled up from, the first time it is seen. */
  from?: string | number;
}

/** A number that rolls its digits like a film counter when it changes, so you see by how much and not only to what. What it
 *  says is plain text, at rest and on its way. */
export function Odometer({ value, from, className, ...props }: OdometerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<string>(null);
  const text = String(value);

  useLayoutEffect(() => {
    const el = ref.current!;
    const before = shown.current;
    shown.current = text;
    if (before !== null && before !== text) return roll(el, before);
    if (from !== undefined) return whenSeen(el, () => roll(el, String(from)));
  }, [text]);

  return <span {...props} ref={ref} className={['fm-odometer', className].filter(Boolean).join(' ')}>{text}</span>;
}
