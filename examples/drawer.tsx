import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer, type DrawerSide } from '@/components/ui/drawer';
import { Fact, Facts } from '@/components/ui/facts';

export function FilmDetails() {
  const [side, setSide] = useState<DrawerSide>('bottom');
  const [isOpen, setOpen] = useState(false);

  function openFrom(next: DrawerSide) {
    setSide(next);
    setOpen(true);
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      <Button variant="primary" onClick={() => openFrom('bottom')}>A sheet from the bottom</Button>
      <Button onClick={() => openFrom('right')}>A drawer from the right</Button>
      <Drawer title="Big Buck Bunny" side={side} open={isOpen} onClose={() => setOpen(false)}>
        <Facts>
          <Fact label="Resolution">1080p HEVC</Fact>
          <Fact label="Size" mono>4.1 GB</Fact>
          <Fact label="Audio">English · Japanese</Fact>
          <Fact label="Played">128 times</Fact>
        </Facts>
      </Drawer>
    </div>
  );
}
