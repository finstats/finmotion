import { useState } from 'react';
import { usePlay } from '@/components/motion/hooks';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export function LikeButton() {
  const [likes, setLikes] = useState(12);
  const [heart, play] = usePlay<HTMLSpanElement>();

  function like() {
    setLikes(likes + 1);
    play([{ scale: 0.4, rotate: '-20deg' }, { scale: 1, rotate: '0deg' }], 'drift');
  }

  return (
    <Button onClick={like}>
      <span ref={heart} style={{ display: 'inline-flex' }}><Icon name="heart" size={15} /></span>
      {likes} likes
    </Button>
  );
}
