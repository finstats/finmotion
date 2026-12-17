import { useRef, type PointerEvent } from 'react';
import { useFollower } from '@/components/motion/hooks';
import { Chip } from '@/components/ui/chip';

export function FollowThePointer() {
  const chip = useRef<HTMLDivElement>(null);
  const place = useFollower({ x: 0, y: 0 }, ({ x, y }) => {
    chip.current!.style.translate = `${x}px ${y}px`;
  });

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    place.to({ x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 }, 'settle');
  }

  return (
    <div
      onPointerMove={follow}
      onPointerLeave={() => place.to({ x: 0, y: 0 }, 'drift')}
      style={{ display: 'grid', placeItems: 'center', width: '100%', height: 280 }}
    >
      <div ref={chip} style={{ pointerEvents: 'none' }}><Chip>Point at me</Chip></div>
    </div>
  );
}
