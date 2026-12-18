import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { StackedBar } from '@/components/ui/stacked-bar';

/** Two invented months of a household's plays: the second has a new television that cannot play everything. */
const MONTHS = [
  { name: 'March', parts: [{ label: 'Direct play', value: 214 }, { label: 'Direct stream', value: 38 }] },
  {
    name: 'April',
    parts: [{ label: 'Direct play', value: 120 }, { label: 'Direct stream', value: 41 }, { label: 'Transcode', value: 96 }],
  },
];

export function HowPlaysWerePlayed() {
  const [month, setMonth] = useState(0);
  const { name, parts } = MONTHS[month]!;

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <StackedBar
          label={`How plays were played in ${name}`}
          parts={parts.map((part) => ({ ...part, display: `${part.value} plays` }))}
        />
      </div>
      <Button onClick={() => setMonth(1 - month)}>{month ? 'Back to March' : 'On to April'}</Button>
    </div>
  );
}
