// FinMotion: the parts, and motion(), which puts them on a page. Each moves one FinUI component and is a file of its own
// (parts/<name>.ts), its styles and its pure rules (<name>.plan.ts) beside it. In React, render <Motion /> instead
// (components/motion/motion.tsx).

import { pace, type Stop } from '../lib/motion';
import type { Part } from './part';
import { barChart } from './bar-chart';
import { copy } from './copy';
import { dataTable } from './data-table';
import { donutChart } from './donut-chart';
import { drawer } from './drawer';
import { field } from './field';
import { heatmap } from './heatmap';
import { lineChart } from './line-chart';
import { pageHeader } from './page-header';
import { poster } from './poster';
import { progress } from './progress';
import { sparkline } from './sparkline';
import { stackedBar } from './stacked-bar';
import { statTile } from './stat-tile';
import { tabs } from './tabs';
import { toast } from './toast';
import { toggle } from './toggle';

export type { Part };

/** Every part, in registry.json's order. The modal is styles only (its arrival): it has no module. */
export const PARTS: Part[] = [
  toggle, tabs, field, copy,
  statTile, barChart, lineChart, sparkline, donutChart, heatmap, stackedBar, progress,
  toast, drawer,
  dataTable, poster, pageHeader,
];

/** Which parts move an element, whoever asked: a page that calls motion() twice moves once. */
const worn = new WeakMap<Element, Set<Part>>();

export interface MotionOptions {
  /** The parts to wear: all of them, unless said. */
  parts?: Part[];
}

/** Moves the FinUI components under `root` (the page by default) that `parts` are for: the ones there now and the ones
 *  drawn later, at the pace FinUI's Motion choice sets, and none of them under reduced motion. Answers stop(). */
export function motion(root: HTMLElement = document.body, { parts = PARTS }: MotionOptions = {}): Stop {
  pace();
  // A preset may arrive as a stylesheet after this: every stylesheet that loads may change FinUI's --ease.
  const repace = (e: Event) => {
    if (e.target instanceof HTMLLinkElement) pace();
  };
  document.addEventListener('load', repace, true);

  // What stops each part on each moved element, kept only while the element is in the page: a stop holds its element, and a
  // list that only grew held every page that was ever left.
  const moved = new Map<Element, Map<Part, Stop | void>>();

  const start = (el: HTMLElement, part: Part) => {
    const wears = worn.get(el) ?? new Set();
    if (wears.has(part)) return;
    worn.set(el, wears.add(part));
    if (!moved.has(el)) moved.set(el, new Map());
    moved.get(el)!.set(part, part.enhance(el));
  };
  const stop = (el: Element, part: Part) => {
    const on = moved.get(el);
    if (!on?.has(part)) return;
    on.get(part)?.();
    on.delete(part);
    worn.get(el)?.delete(part);
  };
  const stopAll = (el: Element) => {
    for (const part of [...moved.get(el)!.keys()]) stop(el, part);
    moved.delete(el);
  };
  const sweep = (node: Node) => {
    if (!(node instanceof HTMLElement || node instanceof SVGElement)) return;
    for (const part of parts) {
      if (node.matches(part.selector)) start(node as HTMLElement, part);
      for (const el of node.querySelectorAll<HTMLElement>(part.selector)) start(el, part);
    }
  };
  // An element that left is stopped and forgotten once the changes are done (one that only moved is still here), and
  // moved again should it come back.
  const letGo = () => {
    for (const el of [...moved.keys()]) {
      if (!root.contains(el)) stopAll(el);
    }
  };
  // A page that marks an element, or unmarks it, while it stands: only what an fm- class opts in to can change so.
  const marks = parts.filter((part) => part.selector.includes('.fm-'));
  const remark = (el: HTMLElement) => {
    for (const part of marks) {
      if (el.matches(part.selector)) start(el, part);
      else stop(el, part);
    }
  };

  sweep(root);
  const watch = new MutationObserver((records) => {
    for (const { type, target, addedNodes } of records) {
      if (type === 'attributes') remark(target as HTMLElement);
      else addedNodes.forEach(sweep);
    }
    if (records.some(({ removedNodes }) => removedNodes.length)) letGo();
  });
  watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

  return () => {
    watch.disconnect();
    document.removeEventListener('load', repace, true);
    for (const el of [...moved.keys()]) stopAll(el);
  };
}
