import { useState } from 'react';
import { useSpring } from '@/components/motion/hooks';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';

// For what is timed outside CSS: it follows FinUI's Motion choice, and is 0 under reduced motion.
// In a stylesheet, the same spring is var(--spring-snap).
export function SlidingChip() {
  const [isRight, setRight] = useState(false);
  const { duration, easing } = useSpring('snap');

  return (
    <div style={{ display: 'grid', gap: 14, width: 240 }}>
      <div style={{ translate: isRight ? '160px' : '0', transition: `translate ${duration}ms ${easing}` }}>
        <Chip mono>{duration} ms</Chip>
      </div>
      <div><Button onClick={() => setRight(!isRight)}>Slide</Button></div>
    </div>
  );
}
