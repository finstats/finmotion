import { useRef } from 'react';
import { springOf } from '@/lib/springs';
import { usePlay, useSpring } from '@/components/motion/hooks';
import { SPRINGS, type SpringName } from '@/components/motion/motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { CodeBlock } from '@/components/ui/code-block';
import { Fact, Facts } from '@/components/ui/facts';
import { Icon } from '@/components/ui/icon';
import { LineChart } from '@/components/ui/line-chart';
import { PageHeader } from '@/components/ui/page-header';
import { Controls, Stillness, useWearing } from './wearing';

const NAMES = Object.keys(SPRINGS) as SpringName[];

const IN_CSS = `.thing { transition: transform var(--spring-snap); }
`;
const IN_REACT = `const [card, play] = usePlay<HTMLDivElement>();

play([{ opacity: 0 }, { opacity: 1 }], 'drift');
`;
const IN_A_SCRIPT = `import { play } from './finmotion/lib/motion';

play(el, [{ opacity: 0 }, { opacity: 1 }], 'drift');
`;

export function SpringsPage() {
  return (
    <div className="site-page">
      <Stillness />
      <PageHeader
        title="Four springs"
        sub="Each a stiffness and a damping, simulated once and compiled to a linear() curve and the time it takes to rest, so a transition, a keyframe and a script move alike."
        right={<Controls />}
      />
      <div className="site-grid-2">
        {NAMES.map((name) => <SpringCard key={name} name={name} curve />)}
      </div>
      <CodeBlock
        label="On a spring"
        panes={[
          { key: 'css', label: 'CSS', text: IN_CSS },
          { key: 'tsx', label: 'React', text: IN_REACT, lang: 'tsx' },
          { key: 'ts', label: 'Any script', text: IN_A_SCRIPT, lang: 'tsx' },
        ]}
      />
    </div>
  );
}

export function SpringCards() {
  return (
    <div className="site-springs">
      {NAMES.map((name) => <SpringCard key={name} name={name} />)}
    </div>
  );
}

/** A spring: something running on it, its curve and its numbers. */
function SpringCard({ name, curve }: { name: SpringName; curve?: boolean }) {
  const { stiffness, damping, line } = SPRINGS[name];
  const { samples, ms } = springOf(SPRINGS[name]);
  const { on } = useWearing();
  const { duration } = useSpring(name);
  const track = useRef<HTMLDivElement>(null);
  const [runner, play] = usePlay<HTMLSpanElement>();
  const isOut = useRef(false);

  function run() {
    const far = Math.max(0, track.current!.clientWidth - runner.current!.offsetWidth);
    const ends = [{ transform: 'translateX(0)' }, { transform: `translateX(${far}px)` }];
    play(isOut.current ? ends.reverse() : ends, name);
    isOut.current = !isOut.current;
  }

  return (
    <Card
      title={name.replace(/^./, (c) => c.toUpperCase())}
      sub={line}
      actions={<Button size="sm" onClick={run}><Icon name="play" size={13} />Run</Button>}
    >
      <div ref={track} className="site-track">
        <span ref={runner} className="site-runner"><Chip>{name}</Chip></span>
      </div>
      {curve && <Curve samples={samples} ms={ms} />}
      <Facts>
        <Fact label="Stiffness" mono>{stiffness}</Fact>
        <Fact label="Damping" mono>{damping}</Fact>
        <Fact label="At rest after" mono>{ms} ms</Fact>
        <Fact label="At this pace" mono>{on ? `${duration} ms` : 'still: FinMotion is off'}</Fact>
      </Facts>
    </Card>
  );
}

/** Where a spring is, from setting off to resting. */
function Curve({ samples, ms }: { samples: number[]; ms: number }) {
  const moments = Array.from({ length: 25 }, (_, i) => i / 24);
  return (
    <LineChart
      labels={moments.map((at) => `${Math.round(at * ms)} ms`)}
      series={[{ name: 'Where it is', values: moments.map((at) => samples[Math.round(at * (samples.length - 1))]!) }]}
      format={(v) => `${Math.round(v * 100)}%`}
      height={160}
    />
  );
}
