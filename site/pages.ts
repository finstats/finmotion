// The pages of the site: a part FinMotion has for a FinUI component, or a piece of its own for React. Each is an example
// (examples/<key>.tsx), drawn with its source beside it, and what is said of it here.

import type { SpringName } from '@/components/motion/motion';

const AT_ONCE = 'At once, when a person does something to it';
const FIRST_SEEN = 'The first time it is seen';
const MARKED = 'Where the page marks it';

export interface Page {
  /** The part's name in registry.json, and its example's. */
  key: string;
  group: string;
  title: string;
  line: string;
  /** What to do to the example. */
  toTry: string;
  when: string;
  springs: SpringName[];
  /** The class that opts in. */
  mark?: string;
  /** How much of the stage its example takes: as much as it needs, unless said. */
  width?: 'wide' | 'narrow';
}

export const PAGES: Page[] = [
  {
    key: 'toggle', group: 'Controls', title: 'A switch with weight', when: AT_ONCE, springs: ['snap'], width: 'narrow',
    line: 'Pressed, FinUI’s knob is thrown across and stretches on the way, landing at rest at the other end.',
    toTry: 'Flip a switch.',
  },
  {
    key: 'tabs', group: 'Controls', title: 'An underline that inches', when: AT_ONCE, springs: ['snap', 'settle'], width: 'wide',
    line: 'One line under the row instead of an edge under each tab, moving like an inchworm: the edge it goes towards leads, the other follows.',
    toTry: 'Choose another tab, with the pointer or the arrow keys.',
  },
  {
    key: 'field', group: 'Controls', title: 'A gentle no', when: AT_ONCE, springs: ['settle'], width: 'narrow',
    line: 'When FinUI gives a field a new error, the input shakes its head the way a person does, and the error arrives under it a moment later.',
    toTry: 'Send it empty, or with something that is not an address.',
  },
  {
    key: 'copy', group: 'Controls', title: 'A tick in one stroke', when: AT_ONCE, springs: ['settle', 'glide'], width: 'narrow',
    line: 'When FinUI’s copy button has copied, its tick is drawn in one stroke rather than swapped in, and a ring spreads from where it was pressed.',
    toTry: 'Copy the line, or the address.',
  },
  {
    key: 'stat-tile', group: 'Numbers and charts', title: 'Numbers roll', when: MARKED, mark: 'fm-roll', springs: ['drift', 'snap'], width: 'wide',
    line: 'A tile whose figure changes rolls it like a film counter, so you see by how much it moved and not only to what. One marked fm-roll rolls up from zero the first time it is seen.',
    toTry: 'Show another week: each figure rolls from the one it showed.',
  },
  {
    key: 'bar-chart', group: 'Numbers and charts', title: 'Columns rise', when: FIRST_SEEN, springs: ['drift'], width: 'wide',
    line: 'The first time a bar chart is seen, its columns rise from the axis one after another and overshoot a hair before resting.',
    toTry: 'Draw it again.',
  },
  {
    key: 'line-chart', group: 'Numbers and charts', title: 'A line drawn as a pen would', when: FIRST_SEEN, springs: ['glide', 'drift'], width: 'wide',
    line: 'The first time a line chart is seen, each line is drawn left to right, the wash under it follows, and the last value lands as its dot.',
    toTry: 'Draw it again.',
  },
  {
    key: 'sparkline', group: 'Numbers and charts', title: 'A small line, drawn in', when: FIRST_SEEN, springs: ['settle', 'drift', 'glide'], width: 'wide',
    line: 'The first time a sparkline is seen it is drawn in, and the last value lands as its dot. Given other values it bends from the shape it had to the new one, and the dot travels with it.',
    toTry: 'Draw them again.',
  },
  {
    key: 'donut-chart', group: 'Numbers and charts', title: 'A donut, poured', when: FIRST_SEEN, springs: ['glide'], width: 'narrow',
    line: 'The first time a donut is seen it is poured round from the top, one share after another, the largest first and longest.',
    toTry: 'Pour it again.',
  },
  {
    key: 'heatmap', group: 'Numbers and charts', title: 'A ripple', when: AT_ONCE, springs: ['settle', 'glide'], width: 'wide',
    line: 'A cell pressed answers like water: the cells around it light and settle in rings, the nearest first. Given other values, each cell that changes goes from its old step to its new one.',
    toTry: 'Press a cell.',
  },
  {
    key: 'stacked-bar', group: 'Numbers and charts', title: 'Parts that shift', when: AT_ONCE, springs: ['glide'], width: 'wide',
    line: 'Given other values, each part of the bar goes from the share it had to its new one, and a part that was not there grows from nothing.',
    toTry: 'On to April, and back.',
  },
  {
    key: 'progress', group: 'Numbers and charts', title: 'Progress on film', when: MARKED, mark: 'fm-film', springs: ['settle'], width: 'narrow',
    line: 'A progress bar marked fm-film runs on film: its track becomes a strip whose frames slide under the gate as the share grows. It is for something played, not something copied.',
    toTry: 'Play on, two minutes at a time.',
  },
  {
    key: 'toast', group: 'Overlays', title: 'Notices held like cards', when: AT_ONCE, springs: ['settle', 'snap'],
    line: 'FinUI’s notices are held like a hand of cards: piled, the newest in front and the older ones peeking out behind it; pointed at, the hand fans open so each can be read. One dismissed drops away while the pile closes up.',
    toTry: 'Send a few, then point at the pile in the corner.',
  },
  {
    key: 'drawer', group: 'Overlays', title: 'A sheet that gives', when: AT_ONCE, springs: ['glide', 'drift'],
    line: 'A drawer slides in on glide. A bottom sheet is held by its head: down it follows the finger and, let go past half its height or flicked, it goes; up it gives like a band.',
    toTry: 'Open the sheet, then drag it by its head.',
  },
  {
    key: 'modal', group: 'Overlays', title: 'A dialog arrives', when: AT_ONCE, springs: ['settle'],
    line: 'A dialog rises a little and comes up to size as the page behind it dims. Styles only: there is nothing to listen to.',
    toTry: 'Open it.',
  },
  {
    key: 'data-table', group: 'Pages', title: 'Rows that make room', when: MARKED, mark: 'fm-arrive', springs: ['settle', 'drift'], width: 'wide',
    line: 'When a FinUI table is sorted, its rows move from where they were to where the sort put them. A table marked fm-arrive deals its rows in, one after another, the first time it is seen.',
    toTry: 'Sort it by any column, twice.',
  },
  {
    key: 'poster', group: 'Pages', title: 'A poster develops, and catches the light', when: MARKED, mark: 'fm-develop · fm-light', springs: ['glide', 'snap', 'drift'],
    line: 'A poster marked fm-develop develops like a photograph as its picture arrives. One marked fm-light tips towards the pointer, and a sheen crosses it where the light would fall. It is for one large poster, not a grid of them.',
    toTry: 'Point at the poster; ask for another picture to see it develop.',
  },
  {
    key: 'page-header', group: 'Pages', title: 'A header that gathers', when: MARKED, mark: 'fm-gathers', springs: [], width: 'wide',
    line: 'A page header marked fm-gathers stays at the top of what scrolls and, tied to the scroll and never on a timer, gathers itself in: the title shrinks into a bar, the line under it folds away.',
    toTry: 'Scroll the page in the box.',
  },
  {
    key: 'motion', group: 'In React', title: '<Motion>', when: 'While it is on the page', springs: [],
    line: 'What puts FinMotion on a page: rendered once, around the app or beside it, it moves the FinUI components there now and the ones drawn later, in a portal too.',
    toTry: 'Open the drawer and flip the switch in it.',
  },
  {
    key: 'odometer', group: 'In React', title: '<Odometer>', when: 'When its number changes', springs: ['drift', 'snap'],
    line: 'A number that rolls its digits like a film counter, the rightmost quickest and each on its own spring. The stat tile rolls with it; a page can use it anywhere a number changes.',
    toTry: 'Add to it, or take from it.',
  },
  {
    key: 'deal', group: 'In React', title: '<Deal>', when: FIRST_SEEN, springs: ['drift'],
    line: 'Deals its children in one after another, like cards onto a table. One that comes later is dealt in as it comes.',
    toTry: 'Show the rest.',
  },
  {
    key: 'flip', group: 'In React', title: '<Flip>', when: 'When its children change places', springs: ['settle'],
    line: 'A list whose children move from where they were to where a render puts them: sorted, shuffled, or making room for one that came or went.',
    toTry: 'Rank them by something else, and again before they are there.',
  },
  {
    key: 'presence', group: 'In React', title: '<Presence>', when: 'When it comes and goes', springs: ['settle', 'snap'], width: 'narrow',
    line: 'What comes and goes rises in as it arrives, and drops away before it is taken off the page, with what it last said.',
    toTry: 'Change something, then save.',
  },
  {
    key: 'use-play', group: 'In React', title: 'usePlay()', when: 'When you say so', springs: ['drift'],
    line: 'An element to move and the function that moves it: keyframes of your own, on one of the springs.',
    toTry: 'Press it.',
  },
  {
    key: 'use-spring', group: 'In React', title: 'useSpring()', when: 'With whatever it times', springs: ['snap'],
    line: 'A spring as it stands on the page, its time and its curve, for what is timed outside CSS.',
    toTry: 'Slide it, then change FinUI’s Motion choice above and slide it again.',
  },
  {
    key: 'use-follower', group: 'In React', title: 'useFollower()', when: 'Every time its target moves', springs: ['settle', 'drift'],
    line: 'Values that chase a target on a spring: a new target bends the movement in flight rather than waiting for it to end, which is what a pointer needs.',
    toTry: 'Move the pointer over the stage, and away.',
  },
  {
    key: 'use-when-seen', group: 'In React', title: 'useWhenSeen()', when: FIRST_SEEN, springs: ['glide'],
    line: 'Runs an entrance once, when the element first comes into view, so it is not spent far down a page where nobody saw it.',
    toTry: 'Draw it again.',
  },
];

export const GROUPS = [...new Set(PAGES.map((page) => page.group))];

/** 'stat-tile' as a person reads it: "Stat tile". A piece for React goes by its own name. */
export const nameOf = ({ key, group, title }: Page) => (group === 'In React' ? title : key.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()));
