import { useLayoutEffect, useRef, type ElementType, type HTMLAttributes } from 'react';
import { rearranged, type SpringName } from '../../lib/motion';

export interface FlipProps extends HTMLAttributes<HTMLElement> {
  /** The element that holds the children: 'ul', 'tbody', a 'div' unless said. */
  as?: ElementType;
  name?: SpringName;
}

/** A list whose children move from where they were to where a render puts them: sorted, shuffled, or making room for one
 *  that came or went. Each child needs its `key`, which is how React knows it moved. */
export function Flip({ as: Tag = 'div', name, ...props }: FlipProps) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => rearranged(ref.current!, { name }), [name]);
  return <Tag {...props} ref={ref} />;
}
