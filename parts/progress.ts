// FinMotion: progress. A progress bar marked fm-film runs on film: its track becomes a strip whose frames slide under the
// gate as the share grows. It is for something played, not something copied.

import { own, type Part } from './part';

export const progress: Part = {
  name: 'progress',
  selector: '.fui-progress.fm-film',
  enhance(bar) {
    const frames = own('fm-progress__frames');
    // The share FinUI says (aria-valuenow, 0 to 100) places the strip; it slides on settle as the share grows.
    const follow = () => {
      const track = bar.querySelector('.fui-progress__track');
      if (!track) return;
      if (frames.parentNode !== track) track.prepend(frames);
      const share = Number(track.getAttribute('aria-valuenow')) / 100;
      frames.style.setProperty('--fm-progress-at', String(share));
    };
    follow();
    const watch = new MutationObserver(follow);
    watch.observe(bar, { attributes: true, attributeFilter: ['aria-valuenow'], childList: true, subtree: true });
    return () => {
      watch.disconnect();
      frames.remove();
    };
  },
};
