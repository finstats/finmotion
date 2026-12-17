import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function RemoveFilm() {
  const [isAsking, setAsking] = useState(false);
  const close = () => setAsking(false);

  return (
    <>
      <Button onClick={() => setAsking(true)}>Remove Sintel</Button>
      <Modal title="Remove Sintel from the library?" open={isAsking} onClose={close}>
        <p>Its plays stay in the history; the file stays on the disk.</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <Button variant="danger" onClick={close}>Remove it</Button>
          <Button variant="ghost" onClick={close}>Keep it</Button>
        </div>
      </Modal>
    </>
  );
}
