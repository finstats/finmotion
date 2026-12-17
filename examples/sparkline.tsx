import { Sparkline } from '@/components/ui/sparkline';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';

const MEASURES = [
  { label: 'Watched this week', weeks: [12, 15, 14, 19, 22, 27, 34] },
  { label: 'Hours this week', weeks: [30, 26, 27, 22, 25, 19, 21] },
  { label: 'New titles', weeks: [2, 3, 3, 5, 4, 7, 9] },
];

export function SevenWeeks() {
  return (
    <StatTiles three>
      {MEASURES.map(({ label, weeks }) => (
        <StatTile
          key={label}
          label={label}
          value={String(weeks.at(-1))}
          hint="Each week for seven weeks"
          spark={<Sparkline values={weeks} label={`${label}, each week: ${weeks.join(', ')}`} />}
        />
      ))}
    </StatTiles>
  );
}
