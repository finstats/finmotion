<p align="center"><img src="site/logo.svg" width="88" height="88" alt=""></p>

# FinMotion

How [FinUI](https://github.com/finstats/finui) moves. FinUI is the components: still, plain, complete on their own;
FinMotion is an extra you put on top: one stylesheet and one component, `<Motion>`, and what FinUI draws moves (its
switches, tabs, charts, tables, notices, dialogs and drawers among it), on four springs, at the pace FinUI's Motion choice
sets, and still under reduced motion. A phone's sheets keep the slide FinUI gives them. TypeScript, React and plain CSS that
you copy and own, with no dependencies but React, like FinUI.

**[See every part move →](https://finmotion.finstats.no/)** · **[Read the docs →](https://finstats.no/finmotion/)**

```sh
curl -fsSL https://finmotion.finstats.no/install.sh | sh    # FinMotion into ./finmotion, beside ./finui
```

```tsx
import './finui/finui.css';
import './finmotion/finmotion.css';
import { Motion } from '@/components/motion/motion';

createRoot(document.getElementById('root')!).render(<Motion><App /></Motion>);
```

How to install it beside FinUI or on its own, the four springs, and where things are in this repository:
**[finstats.no/finmotion](https://finstats.no/finmotion/)**.

GPL-3.0-only, as FinUI and FinStats.
