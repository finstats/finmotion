import { useState } from 'react';
import { Deal } from '@/components/motion/deal';
import { Button } from '@/components/ui/button';
import { Poster } from '@/components/ui/poster';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Spring', 'Agent 327', 'Caminandes', 'Elephants Dream', 'Cosmos Laundromat'];

export function NewInTheLibrary() {
  const [count, setCount] = useState(4);

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <Deal style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
        {FILMS.slice(0, count).map((name) => <Poster key={name} name={name} size="md" />)}
      </Deal>
      {count < FILMS.length && <Button onClick={() => setCount(FILMS.length)}>Show the rest</Button>}
    </div>
  );
}
