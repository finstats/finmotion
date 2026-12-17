import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { ThemeSwitch, type Theme } from '@/components/ui/theme-switch';
import { Tooltip } from '@/components/ui/tooltip';
import { TopBar } from '@/components/ui/top-bar';
import { Landing } from './landing';
import { nameOf, PAGES } from './pages';
import { PartPage, PartsPage } from './parts';
import { SpringsPage } from './springs';
import { keep, kept } from './storage';
import { WearingProvider } from './wearing';

const LINKS = [
  { key: 'parts', href: '#/parts', label: 'Parts' },
  { key: 'springs', href: '#/springs', label: 'Springs' },
  { key: 'finui', href: 'https://finui.finstats.no/', label: 'FinUI' },
  { key: 'github', href: 'https://github.com/finstats/finmotion', label: 'GitHub' },
];

export function App() {
  const main = useRef<HTMLElement>(null);
  const [theme, setTheme] = useTheme();
  const route = useRoute();

  return (
    <WearingProvider>
      <Button
        href="#main"
        className="site-skip"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to the page
      </Button>
      <TopBar
        brand={{ name: <><Mark theme="light" /><Mark theme="dark" />FinMotion</>, href: '#/' }}
        label="FinMotion"
        links={LINKS}
        current={route.startsWith('part/') ? 'parts' : route}
        actions={<ThemeSwitch value={theme} onChange={setTheme} />}
      />
      <main ref={main} className="site-main" id="main" tabIndex={-1}><Page key={route} route={route} /></main>
      <footer className="site-foot muted">
        FinMotion is free software under the GNU GPL v3. Everything on this site is drawn by FinUI and moved by FinMotion.
      </footer>
      <Tooltip />
    </WearingProvider>
  );
}

function Page({ route }: { route: string }) {
  const part = PAGES.find(({ key }) => route === `part/${key}`);
  if (part) return <PartPage page={part} />;
  if (route === 'springs') return <SpringsPage />;
  return route === 'parts' ? <PartsPage /> : <Landing />;
}

const titleOf = (route: string) => {
  const part = PAGES.find(({ key }) => route === `part/${key}`);
  const name = part ? nameOf(part) : { springs: 'Springs', parts: 'Parts' }[route];
  return name ? `${name} · FinMotion` : 'FinMotion';
};

function onHash(changed: () => void) {
  addEventListener('hashchange', changed);
  return () => removeEventListener('hashchange', changed);
}

/** What the address asks for: '', 'parts', 'springs' or 'part/<key>'. Another page is read from its top. */
function useRoute() {
  const route = useSyncExternalStore(onHash, () => location.hash.replace(/^#\/?/, ''));
  useEffect(() => {
    document.title = titleOf(route);
    return () => scrollTo({ top: 0 });
  }, [route]);
  return route;
}

/** The theme of the page, kept in this browser. */
function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const was = kept('finmotion.theme');
    return was === 'light' || was === 'dark' ? was : 'device';
  });
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === 'device') delete root.dataset.theme;
    else root.dataset.theme = theme;
    keep('finmotion.theme', theme === 'device' ? null : theme);
  }, [theme]);
  return [theme, setTheme] as const;
}

/** FinMotion's mark without its tile: one file per theme, and site.css shows the one that fits. */
function Mark({ theme }: { theme: 'light' | 'dark' }) {
  return <img className={`site-logo site-logo--${theme}`} src={`site/mark-${theme}.svg`} width={22} height={22} alt="" />;
}
