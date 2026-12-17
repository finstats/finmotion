// FinMotion: poster. A FinUI poster marked fm-develop develops like a photograph as its picture arrives, from soft and
// colourless (not one already in the cache: it was there before anybody could watch). One marked fm-light tips towards the
// pointer, and a sheen crosses it where the light would fall. It is for one large poster, not a grid of them.

import { follower, play, type Stop } from '../lib/motion';
import { own, type Part } from './part';
import { lean } from './poster.plan';

const SOFT: Keyframe = { filter: 'blur(8px) grayscale(1) sepia(.6) brightness(1.15)', opacity: 0.6 };

function develops(box: HTMLElement): Stop {
  const there = box.querySelector('img');
  const already = there?.complete ? there.currentSrc : null;
  const arrived = ({ target }: Event) => {
    const picture = target as HTMLImageElement;
    if (picture.currentSrc !== already) play(picture, [SOFT, { filter: 'none', opacity: 1 }], 'glide', { fill: 'none' });
  };
  // Heard on the way down to the picture, so another one that takes its place develops too.
  box.addEventListener('load', arrived, true);
  return () => box.removeEventListener('load', arrived, true);
}

function catchesLight(box: HTMLElement): Stop {
  const sheen = own('fm-poster__sheen');
  const tilt = follower({ ry: 0, rx: 0 }, ({ ry, rx }) => {
    box.style.transform = ry || rx ? `perspective(600px) rotateY(${ry}deg) rotateX(${rx}deg)` : '';
  });
  const moved = (e: PointerEvent) => {
    const { left, top, width, height } = box.getBoundingClientRect();
    const { ry, rx, x, y } = lean((e.clientX - left) / width - 0.5, (e.clientY - top) / height - 0.5);
    if (sheen.parentNode !== box) box.append(sheen);
    sheen.style.setProperty('--fm-poster-x', `${x}%`);
    sheen.style.setProperty('--fm-poster-y', `${y}%`);
    tilt.to({ ry, rx }, 'snap');
  };
  const left = () => {
    sheen.remove();
    tilt.to({ ry: 0, rx: 0 }, 'drift');
  };
  box.addEventListener('pointermove', moved);
  box.addEventListener('pointerleave', left);
  return () => {
    box.removeEventListener('pointermove', moved);
    box.removeEventListener('pointerleave', left);
    sheen.remove();
    tilt.jump({ ry: 0, rx: 0 });
  };
}

export const poster: Part = {
  name: 'poster',
  selector: '.fui-poster.fm-develop, .fui-poster.fm-light',
  enhance(box) {
    const stops: Stop[] = [];
    if (box.classList.contains('fm-develop')) stops.push(develops(box));
    if (box.classList.contains('fm-light')) stops.push(catchesLight(box));
    return () => stops.forEach((stop) => stop());
  },
};
