import { Tabs } from '@/components/ui/tabs';

export function FilmTabs() {
  return (
    <Tabs
      label="Big Buck Bunny"
      tabs={[
        { key: 'overview', label: 'Overview', panel: 'A giant rabbit, three bullies and a quiet afternoon in the meadow.' },
        { key: 'plays', label: 'Plays', count: 128, panel: 'Played 128 times by five people, most of them on a Sunday evening.' },
        { key: 'files', label: 'Files', count: 2, panel: '1080p HEVC, 4.1 GB; and 4K, 11 GB.' },
        { key: 'people', label: 'Everyone who watched it', panel: 'alice, bob, carol, dave and erin.' },
      ]}
    />
  );
}
