import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Poster } from '@/components/ui/poster';

/** A picture nobody has seen yet, in place of a film's own. */
function paint(seed: number) {
  const hue = seed % 360;
  const picture = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 30">
    <rect width="20" height="30" fill="hsl(${hue} 45% 45%)"/>
    <circle cx="13" cy="10" r="4" fill="hsl(${hue + 40} 70% 70%)"/>
    <path d="M0 24 8 17l5 5 3-2 4 4v6H0z" fill="hsl(${hue} 45% 25%)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(picture)}`;
}

export function FeaturedFilm() {
  const [seed, setSeed] = useState(Date.now);

  return (
    <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
      <Poster className="fm-develop fm-light" size="lg" name="Spring" src={paint(seed)} />
      <Button onClick={() => setSeed(Date.now())}>Another picture</Button>
    </div>
  );
}
