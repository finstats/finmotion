import { useLayoutEffect, useRef, type ElementType, type HTMLAttributes } from 'react';
import { deal, whenSeen, type DealOptions } from '../../lib/motion';

export interface DealProps extends HTMLAttributes<HTMLElement>, DealOptions {
  /** The element that holds the children: 'ul', 'tbody', a 'div' unless said. */
  as?: ElementType;
}

/** Deals its children in one after another, like cards onto a table, the first time it is seen. One that comes later is
 *  dealt in as it comes. */
export function Deal({ as: Tag = 'div', name, every, rise, ...props }: DealProps) {
  const ref = useRef<HTMLElement>(null);
  const dealt = useRef(new WeakSet<Element>());

  useLayoutEffect(() => {
    const el = ref.current!;
    const fresh = [...el.children].filter((child) => !dealt.current.has(child));
    if (!fresh.length) return;
    return whenSeen(el, () => {
      for (const child of fresh) dealt.current.add(child);
      deal(fresh, { name, every, rise });
    });
  });

  return <Tag {...props} ref={ref} />;
}
