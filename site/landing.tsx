import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CodeBlock } from '@/components/ui/code-block';
import { Hero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
import { SectionHeader } from '@/components/ui/page-header';
import { LivingRoom } from './living-room';
import { PartIndex } from './parts';
import { SpringCards } from './springs';
import { Controls, Stillness } from './wearing';

const IN_YOUR_APP = `import './finui/finui.css';
import './finmotion/finmotion.css';
import { Motion } from '@/components/motion/motion';

createRoot(document.getElementById('root')!).render(
  <Motion>
    <App />
  </Motion>,
);
`;
const GET_IT = `curl -fsSL https://finui.finstats.no/install.sh | sh        # FinUI into ./finui
curl -fsSL https://finmotion.finstats.no/install.sh | sh    # FinMotion into ./finmotion, beside it
`;

const FOLLOWS = [
  {
    title: 'FinUI’s Motion choice is the pace',
    line: 'Quick is quicker, Slow slower, Off still. Every spring’s time is multiplied by it. Try it above.',
  },
  {
    title: 'Reduced motion stills everything',
    line: 'Above anything a page or a script set. Nothing moves for a device that asks.',
  },
  {
    title: 'What a person did moves at once',
    line: 'A press, a sort, a drag. What arrives (rows dealt in, a poster developing) waits for an fm- class the page adds.',
  },
  {
    title: 'FinUI needs no change',
    line: 'Each part finds its component by FinUI’s own classes and moves what FinUI draws, now and as it is drawn.',
  },
];

export function Landing() {
  return (
    <div className="site-page">
      <Stillness />
      <Hero
        className="site-hero"
        title="How FinUI moves."
        lede="FinUI’s components are still, plain and complete on their own. FinMotion is one stylesheet and one component on top of them, and what FinUI draws moves: on four springs, at the pace FinUI’s Motion choice sets, and not at all for a device that asks for stillness."
        actions={<><Button href="#/parts" variant="primary">See every part</Button><Button href="#/springs">The four springs</Button></>}
        aside={<div className="site-hero-aside"><LivingRoom /></div>}
      >
        <Controls />
        <CodeBlock
          label="Put it on a page"
          panes={[
            { key: 'tsx', label: 'In your app', text: IN_YOUR_APP, lang: 'tsx' },
            { key: 'sh', label: 'Get it', text: GET_IT },
          ]}
        />
      </Hero>
      <section className="site-group">
        <SectionHeader
          title="Four springs"
          sub="Everything moves on one of them, each a feeling: physics simulated once and compiled to what CSS understands."
          right={<Button size="sm" variant="ghost" href="#/springs">Their curves<Icon name="chevronRight" size={13} /></Button>}
        />
        <SpringCards />
      </section>
      <section className="site-group">
        <SectionHeader title="It follows FinUI, and the person" />
        <div className="site-grid-2">
          {FOLLOWS.map(({ title, line }) => <Card key={title} title={title} sub={line} />)}
        </div>
      </section>
      <PartIndex />
    </div>
  );
}
