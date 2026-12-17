import { useState } from 'react';
import { Odometer } from '@/components/motion/odometer';
import { Button } from '@/components/ui/button';

export function PlaysCounter() {
  const [plays, setPlays] = useState(1284);

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <p style={{ fontSize: 40, fontWeight: 650 }}>
        <Odometer value={plays.toLocaleString('en')} from="0" /> plays
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => setPlays(plays + 1)}>One more</Button>
        <Button onClick={() => setPlays(plays + 137)}>A busy evening</Button>
        <Button variant="ghost" onClick={() => setPlays(Math.max(0, plays - 50))}>Take 50 back</Button>
      </div>
    </div>
  );
}
