import { Heatmap } from '@/components/ui/heatmap';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

/** An invented week: quiet mornings, busy evenings. */
function plays(day: number, hour: number) {
  const usual = hour >= 18 ? 6 : hour >= 12 ? 2 : 0;
  return usual + ((day * 5 + hour * 3) % 4);
}

export function WhenPeopleWatch() {
  return (
    <Heatmap
      title="When people watch"
      sub="Plays by hour and weekday"
      rows={DAYS}
      cols={HOURS}
      values={DAYS.map((_, day) => HOURS.map((_, hour) => plays(day, hour)))}
    />
  );
}
