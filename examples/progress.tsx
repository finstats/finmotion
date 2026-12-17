import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress';

const FILM = { title: 'Sintel', minutes: 15 };

export function NowPlaying() {
  const [minute, setMinute] = useState(3);

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <ProgressBar
          className="fm-film"
          label={FILM.title}
          value={minute / FILM.minutes}
          detail={`Minute ${minute} of ${FILM.minutes}, on the living room TV`}
        />
      </div>
      <Button onClick={() => setMinute((minute + 2) % (FILM.minutes + 1))}>Two minutes on</Button>
    </div>
  );
}
