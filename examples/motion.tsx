import { useState } from 'react';
import { Motion } from '@/components/motion/motion';
import { Drawer } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';

// Once, around the app: every FinUI component in it moves, the drawer in its portal too.
export function App() {
  const [isOpen, setOpen] = useState(false);
  const [isPublic, setPublic] = useState(true);

  return (
    <Motion>
      <Button variant="primary" onClick={() => setOpen(true)}>Profile settings</Button>
      <Drawer title="Profile" open={isOpen} onClose={() => setOpen(false)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Toggle checked={isPublic} onChange={setPublic} aria-labelledby="profile-public" />
          <span id="profile-public">Anyone with the link sees it</span>
        </div>
      </Drawer>
    </Motion>
  );
}
