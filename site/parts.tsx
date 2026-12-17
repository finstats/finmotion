import { useEffect, useRef, useState } from 'react';
import { EXAMPLES } from 'finmotion:examples';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CodeBlock } from '@/components/ui/code-block';
import { Fact, Facts } from '@/components/ui/facts';
import { Icon } from '@/components/ui/icon';
import { PageHeader, SectionHeader } from '@/components/ui/page-header';
import { SectionNav } from '@/components/ui/sections';
import { GROUPS, nameOf, PAGES, type Page } from './pages';
import { Controls, Stillness } from './wearing';

export function PartsPage() {
  return (
    <div className="site-page">
      <Stillness />
      <PageHeader
        title="Parts"
        sub="The FinUI components FinMotion moves, and its own pieces for React. Each has a page to try it on."
        right={<Controls />}
      />
      <PartIndex />
    </div>
  );
}

/** Every page, by its group: the landing's index and the Parts page are the same list. */
export function PartIndex() {
  return GROUPS.map((group) => (
    <section key={group} className="site-group">
      <SectionHeader title={group} />
      <div className="site-grid">
        {PAGES.filter((page) => page.group === group).map((page) => (
          <Card key={page.key} href={`#/part/${page.key}`} title={nameOf(page)} sub={page.group === 'In React' ? page.line : page.title} />
        ))}
      </div>
    </section>
  ));
}

const SECTIONS = PAGES.map((page) => ({ key: `part/${page.key}`, label: nameOf(page), icon: 'layers' as const, group: page.group }));

/** One part: its example to press, sort, drag or scroll, what moves, and the example's source. */
export function PartPage({ page }: { page: Page }) {
  const { source } = EXAMPLES[page.key]!;
  return (
    <div className="site-bench">
      <SideList current={`part/${page.key}`} />
      <div className="site-bench-main">
        <Stillness />
        <PageHeader title={<>{page.title} <span className="mono muted">{page.key}</span></>} sub={page.line} right={<Controls />} />
        <Stage page={page} />
        <div className="site-docs">
          <WhatMoves page={page} />
          <CodeBlock label="The example’s code" panes={[{ key: 'tsx', label: `${page.key}.tsx`, text: source, lang: 'tsx' }]} />
        </div>
      </div>
    </div>
  );
}

/** Every part, the open one in sight: the list is longer than a screen. */
function SideList({ current }: { current: string }) {
  const side = useRef<HTMLElement>(null);
  useEffect(() => {
    side.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, []);
  return (
    <aside ref={side} className="site-side">
      <SectionNav base="#" sections={SECTIONS} current={current} label="Parts" />
    </aside>
  );
}

function Stage({ page: { key, toTry, width } }: { page: Page }) {
  const { Example } = EXAMPLES[key]!;
  const [drawn, setDrawn] = useState(0);
  return (
    <Card
      title={toTry}
      actions={<Button size="sm" variant="ghost" onClick={() => setDrawn(drawn + 1)}><Icon name="refresh" size={13} />Draw it again</Button>}
    >
      <div className="site-stage">
        <div className={width && `site-${width}`}><Example key={drawn} /></div>
      </div>
    </Card>
  );
}

function WhatMoves({ page: { key, group, when, mark, springs } }: { page: Page }) {
  return (
    <Card title="What moves">
      <Facts>
        <Fact label="Moves" wide>
          {group === 'In React' ? 'What you give it: it is FinMotion’s own' : <>FinUI’s <span className="mono">{key}</span></>}
        </Fact>
        <Fact label="When" wide>{when}</Fact>
        {mark && <Fact label="Mark" wide mono>{mark}</Fact>}
        <Fact label="Springs" wide>{springs.join(', ') || 'None of its own'}</Fact>
        <Fact label="Reduced motion" wide>Still</Fact>
      </Facts>
    </Card>
  );
}
