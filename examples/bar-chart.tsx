import { BarChart } from '@/components/ui/bar-chart';

export function PlaysByWeekday() {
  return (
    <BarChart
      title="Plays by weekday"
      sub="An invented week"
      categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
      series={[
        { name: 'Films', values: [12, 9, 14, 11, 22, 31, 27] },
        { name: 'Episodes', values: [18, 21, 17, 24, 19, 26, 30] },
      ]}
    />
  );
}
