import { LineChart } from '@/components/ui/line-chart';

export function PlaysByMonth() {
  return (
    <LineChart
      title="Plays"
      sub="Each month of the last year"
      labels={['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']}
      series={[
        { name: 'Films', values: [74, 91, 102, 105, 102, 94, 86, 83, 91, 106, 118, 132] },
        { name: 'Episodes', values: [120, 119, 110, 99, 97, 109, 129, 148, 156, 155, 152, 158] },
      ]}
    />
  );
}
