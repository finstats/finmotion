import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast, Toaster, type ToastOptions } from '@/components/ui/toast';

const NEWS: ToastOptions[] = [
  { text: 'The library was read again: 12 new titles.', tone: 'good' },
  { text: 'Sintel was added to Films.' },
  { text: 'The server took long to answer.', tone: 'warning' },
  { text: 'alice started watching Spring.' },
  { text: 'The backup could not be written.', tone: 'critical' },
];

export function LibraryNews() {
  const sent = useRef(0);

  return (
    <>
      <Button variant="primary" onClick={() => toast(NEWS[sent.current++ % NEWS.length]!)}>Send a notice</Button>
      {/* Once in an app, wherever it is. */}
      <Toaster />
    </>
  );
}
