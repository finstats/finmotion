import { DonutChart } from '@/components/ui/donut-chart';

export function HowItPlays() {
  return (
    <DonutChart
      title="How it plays"
      sub="An invented month"
      total={{ value: '1,284', label: 'plays' }}
      parts={[
        { name: 'Direct play', value: 796 },
        { name: 'Direct stream', value: 295 },
        { name: 'Transcode', value: 193 },
      ]}
    />
  );
}
