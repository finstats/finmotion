// FinMotion: stacked-bar. Given other values, each part goes from the share it had to its new one, and a part that was not
// there grows from nothing, so the bar is seen to shift rather than be swapped.

import { morph, redrawn, styled } from '../lib/morph';
import type { Part } from './part';

const PART = '.fui-stacked-bar__part';

export const stackedBar: Part = {
  name: 'stacked-bar',
  selector: '.fui-stacked-bar__bar',
  enhance(bar) {
    const shifting = redrawn(bar, PART, ['style'], (part, before) => {
      morph(part, 'flex-grow', styled(before.get('style'), 'flex-grow'), styled(part.getAttribute('style'), 'flex-grow'));
    });
    const arriving = new MutationObserver((records) => {
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (node instanceof Element && node.matches(PART)) morph(node, 'flex-grow', '0', styled(node.getAttribute('style'), 'flex-grow'));
        }
      }
    });
    arriving.observe(bar, { childList: true });
    return () => {
      shifting();
      arriving.disconnect();
    };
  },
};
