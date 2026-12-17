import { Card } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';

const FILMS = [
  { title: 'Big Buck Bunny', watched: '3h 12m', size: '4.1 GB', plays: 1204 },
  { title: 'Sintel', watched: '52m', size: '850 MB', plays: 96 },
  { title: 'Tears of Steel', watched: '1d 2h', size: '12 GB', plays: 715 },
  { title: 'Cosmos Laundromat', watched: '4h 40m', size: '310 MB', plays: 41 },
  { title: 'Elephants Dream', watched: '2h 1m', size: '2.2 GB', plays: 380 },
  { title: 'Spring', watched: '8m', size: '160 MB', plays: 7 },
];

// Sorting moves the rows of every table. fm-arrive deals this one's in, too, the first time it is seen.
export function FilmsTable() {
  return (
    <Card title="Films" flush>
      <DataTable
        scrollClassName="fm-arrive"
        rows={FILMS}
        rowKey={(film) => film.title}
        columns={[
          { key: 'title', header: 'Title', cell: (film) => film.title },
          { key: 'watched', header: 'Watch time', align: 'right', cell: (film) => film.watched },
          { key: 'size', header: 'Size', align: 'right', cell: (film) => film.size },
          { key: 'plays', header: 'Plays', align: 'right', cell: (film) => film.plays.toLocaleString('en') },
        ]}
      />
    </Card>
  );
}
