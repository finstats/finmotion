import { useState } from 'react';
import { BarChart } from '@/components/ui/bar-chart';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DonutChart } from '@/components/ui/donut-chart';
import { Icon } from '@/components/ui/icon';
import { LineChart } from '@/components/ui/line-chart';
import { SettingRow } from '@/components/ui/setting-row';
import { StatTile, StatTiles } from '@/components/ui/stat-tile';
import { Tabs } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';

/** FinUI's components as a page has them, and FinMotion on them. */
export function LivingRoom() {
  const [drawn, setDrawn] = useState(0);
  return (
    <Card
      title="Living room"
      sub="FinUI’s components, and FinMotion on them"
      actions={<Button size="sm" variant="ghost" onClick={() => setDrawn(drawn + 1)}><Icon name="refresh" size={13} />Again</Button>}
    >
      <Room key={drawn} />
    </Card>
  );
}

function Room() {
  return (
    <div className="site-stack">
      <StatTiles three>
        <StatTile className="fm-roll" label="Watch time" value="42h 10m" hint="This week" />
        <StatTile className="fm-roll" label="Plays" value="1,284" hint="This week" />
        <StatTile className="fm-roll" label="People" value="5" hint="This week" />
      </StatTiles>
      <Tabs
        label="This week"
        tabs={[
          { key: 'month', label: 'Each month', panel: <EachMonth /> },
          { key: 'days', label: 'Each day', panel: <EachDay /> },
          { key: 'how', label: 'How it plays', panel: <HowItPlays /> },
        ]}
      />
      <div className="fui-setting-row__rows">
        <SettingRow id="site-live-public" label="Public profiles">
          <Toggle defaultChecked aria-labelledby="site-live-public-label" />
        </SettingRow>
      </div>
    </div>
  );
}

const EachMonth = () => (
  <LineChart labels={['Jun', 'Jul', 'Aug', 'Sep', 'Oct']} series={[{ name: 'Plays', values: [820, 940, 870, 1130, 1284] }]} height={150} />
);

const EachDay = () => (
  <BarChart
    categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
    series={[{ name: 'Plays', values: [120, 96, 141, 118, 220, 310, 279] }]}
    height={150}
  />
);

const HowItPlays = () => (
  <DonutChart
    parts={[{ name: 'Direct play', value: 62 }, { name: 'Direct stream', value: 23 }, { name: 'Transcode', value: 15 }]}
    size={140}
  />
);
