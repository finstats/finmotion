// The site runs on Preact under React's name, and Preact writes a few attributes otherwise than React does for the same JSX.
// Put right here, before anything is drawn. It is the site's alone: what FinMotion ships knows of React and nothing else.

import { options } from 'preact';

function asReactWrites(props: Record<string, unknown>) {
  // In SVG names are case-sensitive, and `tabIndex` is none: a chart could not be reached by keyboard.
  if ('tabIndex' in props) {
    props.tabindex = props.tabIndex;
    delete props.tabIndex;
  }
  // Off has to be said: without the attribute a browser checks the spelling of an address.
  if (props.spellCheck === false) props.spellCheck = 'false';
}

const before = options.vnode;
options.vnode = (vnode) => {
  if (typeof vnode.type === 'string') asReactWrites(vnode.props as Record<string, unknown>);
  before?.(vnode);
};
