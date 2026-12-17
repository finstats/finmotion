import { useState } from 'react';
import { Presence } from '@/components/motion/presence';
import { Button } from '@/components/ui/button';
import { Callout } from '@/components/ui/callout';

export function UnsavedChanges() {
  const [changed, setChanged] = useState(false);

  return (
    <div style={{ display: 'grid', gap: 14, minHeight: 140, alignContent: 'start' }}>
      <div><Button disabled={changed} onClick={() => setChanged(true)}>Change something</Button></div>
      <Presence show={changed}>
        <Callout
          title="You have unsaved changes"
          action={<Button size="sm" variant="primary" onClick={() => setChanged(false)}>Save</Button>}
        >
          They are lost when you leave the page.
        </Callout>
      </Presence>
    </div>
  );
}
