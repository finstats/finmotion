import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { RankList } from '@/components/ui/rank-list';

const FILMS = ['Big Buck Bunny', 'Sintel', 'Tears of Steel', 'Cosmos Laundromat', 'Elephants Dream', 'Spring', 'Agent 327', 'Caminandes'];

export function LivingRoom() {
  return (
    <div style={{ height: 360, overflowY: 'auto', padding: '0 16px' }}>
      <PageHeader
        className="fm-gathers"
        title="Living room"
        sub="An invented week on an invented server"
        right={<Button size="sm">Share</Button>}
      />
      <RankList rows={FILMS.map((name, i) => ({ name, value: `${14 - i}h`, note: `${31 - i * 3} plays` }))} />
    </div>
  );
}
