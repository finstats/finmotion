// FinMotion on this site: worn as any page wears it, with a switch that takes it off, so FinUI is seen as it ships, and
// FinUI's own Motion choice, which sets the pace.

import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CHOICES } from 'finui:motion';
import { Motion, pace } from '@/components/motion/motion';
import { Callout } from '@/components/ui/callout';
import { Segmented } from '@/components/ui/segmented';
import { Toggle } from '@/components/ui/toggle';
import { keep, kept } from './storage';

interface Wearing {
  on: boolean;
  wear: (on: boolean) => void;
  /** The Motion choice's key. */
  choice: string;
  choose: (key: string) => void;
}

const WearingContext = createContext<Wearing | null>(null);
export const useWearing = () => useContext(WearingContext)!;

/** FinMotion's stylesheet is off with it: FinUI is then as it ships. */
function setSheet(on: boolean) {
  document.querySelector<HTMLLinkElement>('#finmotion-css')!.disabled = !on;
}

export function WearingProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(() => {
    const worn = kept('finmotion.on') !== 'off';
    setSheet(worn);
    return worn;
  });
  const [choice, setChoice] = useState(() => kept('finmotion.pace') ?? CHOICES[0]!.key);
  const { tokens = {} } = CHOICES.find(({ key }) => key === choice) ?? {};
  const css = Object.entries(tokens).map(([token, value]) => `${token}: ${value};`).join(' ');

  // FinMotion reads the pace from FinUI's --ease, which the style below has just set.
  useLayoutEffect(() => {
    if (on) pace();
  }, [on, css]);

  const wearing: Wearing = {
    on,
    wear(next) {
      setSheet(next);
      setOn(next);
      keep('finmotion.on', next ? null : 'off');
    },
    choice,
    choose(key) {
      setChoice(key);
      keep('finmotion.pace', key === CHOICES[0]!.key ? null : key);
    },
  };
  return (
    <WearingContext value={wearing}>
      <style>{css && `:root { ${css} }`}</style>
      {on && <Motion />}
      {children}
    </WearingContext>
  );
}

/** What every page carries: FinUI's Motion choice, and FinMotion on or off. */
export function Controls() {
  const { on, wear, choice, choose } = useWearing();
  return (
    <div className="site-controls">
      <span className="site-row">
        <span className="muted">Motion</span>
        <Segmented
          label="FinUI’s Motion choice"
          size="sm"
          value={choice}
          options={CHOICES.map(({ key, label }) => ({ value: key, label }))}
          onChange={choose}
        />
      </span>
      <span className="site-row">
        <Toggle checked={on} onChange={wear} aria-labelledby="site-wearing" />
        <span id="site-wearing">FinMotion</span>
      </span>
    </div>
  );
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function onReduce(changed: () => void) {
  reduce.addEventListener('change', changed);
  return () => reduce.removeEventListener('change', changed);
}

/** Said once at the top of every page when nothing will move, and why. */
export function Stillness() {
  const { on } = useWearing();
  const reduced = useSyncExternalStore(onReduce, () => reduce.matches);
  return (
    <>
      {reduced && (
        <Callout title="Your device asks for reduced motion">
          FinMotion stills everything for it, above anything a page or a script sets, so nothing on this site moves for you.
          That is FinMotion working.
        </Callout>
      )}
      {!on && (
        <Callout title="FinMotion is off">
          This is FinUI as it ships: still, plain and complete. Switch FinMotion on to see it move.
        </Callout>
      )}
    </>
  );
}
