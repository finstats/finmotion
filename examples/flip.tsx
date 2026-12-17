import { useState } from 'react';
import { Flip } from '@/components/motion/flip';
import { Chip } from '@/components/ui/chip';
import { Segmented } from '@/components/ui/segmented';

const PEOPLE = [
  { name: 'alice', hours: 20, plays: 29 },
  { name: 'bob', hours: 14, plays: 40 },
  { name: 'carol', hours: 25, plays: 18 },
  { name: 'dave', hours: 8, plays: 33 },
];

export function Leaderboard() {
  const [by, setBy] = useState<'hours' | 'plays'>('hours');
  const ranked = PEOPLE.toSorted((a, b) => b[by] - a[by]);

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <Segmented
        label="Ranked by"
        value={by}
        onChange={setBy}
        options={[{ value: 'hours', label: 'Hours' }, { value: 'plays', label: 'Plays' }]}
      />
      <Flip as="ol" style={{ display: 'grid', gap: 8, padding: 0, listStyle: 'none' }}>
        {ranked.map((person) => (
          <li key={person.name}><Chip>{person.name} <span className="mono">{person[by]}</span></Chip></li>
        ))}
      </Flip>
    </div>
  );
}
