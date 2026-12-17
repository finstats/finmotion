import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';

const WEEKS = [
  { name: 'This week', watched: '42h 10m', plays: '1,284', people: '5' },
  { name: 'Last week', watched: '47h 05m', plays: '1,377', people: '6' },
  { name: 'Two weeks ago', watched: '39h 52m', plays: '1,191', people: '6' },
];

// A figure that changes rolls to the next. fm-roll rolls it up from zero, too, the first time it is seen.
export function WeekInNumbers() {
  const [at, setAt] = useState(0);
  const { name, watched, plays, people } = WEEKS[at]!;

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <StatTiles three>
        <StatTile className="fm-roll" label="Watch time" value={watched} hint={name} />
        <StatTile className="fm-roll" label="Plays" value={plays} hint={name} />
        <StatTile className="fm-roll" label="People" value={people} hint={name} />
      </StatTiles>
      <div><Button onClick={() => setAt((at + 1) % WEEKS.length)}>Another week</Button></div>
    </div>
  );
}
