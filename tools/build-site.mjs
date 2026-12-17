// The site the pages workflow publishes: FinMotion shown on FinUI, as plain files any static server can hand out, from any
// folder of it: every address in them is relative. It is made of FinUI, so it is built from a FinUI checkout (beside
// FinMotion, or FINUI_DIR; the workflow checks one out) as well as from FinMotion:
//
//   index.html     the site (site/index.html), its script and its layout bundled in assets/, its logos in site/
//   finui/         FinUI's stylesheets joined in finui.css, and the fonts they name
//   finmotion/     FinMotion as it ships, for the installer to fetch, and finmotion.css: its stylesheets joined
//   install.sh     the installer (tools/install.sh), with the list of FinMotion's files filled in
//
// node tools/build-site.mjs <folder>
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const LOGOS = ['logo.svg', 'mark-light.svg', 'mark-dark.svg'];

const listed = ({ foundation, parts = [], components }) => [...foundation, ...[...parts, ...components].flatMap(({ files }) => files)];

/** A registry's stylesheets as one, in its order: the foundation first, then each part's, then each component's. */
export const joined = (registry, read) =>
  listed(registry).filter((f) => f.endsWith('.css')).map((f) => `/* ${f} */\n${read(f).trimEnd()}\n`).join('\n');

/** `import { EXAMPLES } from 'finmotion:examples'`: every file of examples/, drawn and as its source. */
function examplesModule() {
  const names = fs.readdirSync(path.join(root, 'examples')).map((f) => path.basename(f, '.tsx')).sort();
  const imports = names.map((name, i) => `import * as example${i} from './examples/${name}';`);
  const entries = names.map((name, i) => {
    const source = fs.readFileSync(path.join(root, `examples/${name}.tsx`), 'utf8');
    return `'${name}': { Example: Object.values(example${i})[0], source: ${JSON.stringify(source)} }`;
  });
  return `${imports.join('\n')}\nexport const EXAMPLES = {\n  ${entries.join(',\n  ')},\n};\n`;
}

/** `import { CHOICES } from 'finui:motion'`: the options of FinUI's Motion choice, as its presets have them. */
function motionModule(finui) {
  const { axes } = JSON.parse(fs.readFileSync(path.join(finui, 'create/presets.json'), 'utf8'));
  return `export const CHOICES = ${JSON.stringify(axes.find(({ key }) => key === 'motion').options)};`;
}

/** What site/modules.d.ts declares. */
const modules = (finui) => ({
  name: 'modules',
  setup(build) {
    const made = { 'finmotion:examples': examplesModule, 'finui:motion': () => motionModule(finui) };
    build.onResolve({ filter: /^(finmotion|finui):/ }, ({ path: name }) => ({ path: name, namespace: 'made' }));
    build.onLoad({ filter: /.*/, namespace: 'made' }, ({ path: name }) => ({ contents: made[name](), resolveDir: root }));
  },
});

/** Whose code is in the bundles besides our own: each package, its version and licence, and the licence as it came with it. */
function notice(metafile) {
  const folders = new Set(Object.keys(metafile.inputs).map((file) => /^.*node_modules\/(?:@[^/]+\/)?[^/]+/.exec(file)?.[0]).filter(Boolean));
  return [...folders].sort().map((folder) => {
    const dir = path.join(root, folder);
    const { name, version, license, repository } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const address = String(repository?.url ?? repository ?? '').replace(/^git\+|\.git$/g, '').replace(/^(?=[\w-]+\/[\w.-]+$)/, 'https://github.com/');
    const text = fs.readdirSync(dir).find((file) => /^licen[sc]e/i.test(file));
    if (!text) throw new Error(`${name} ships no licence file: say how it may be passed on before it is bundled`);
    return `${name} ${version}, ${license}, ${address}\n\n${fs.readFileSync(path.join(dir, text), 'utf8').trim()}\n`;
  }).join(`\n${'-'.repeat(78)}\n\n`);
}

/** Bundles the site into `out`/assets, each file under a name that changes with what is in it; answers those names by the
 *  file they were made of. It runs on Preact, under React's name: the same components, a tenth of the download. */
async function bundle(out, finui) {
  const { metafile } = await esbuild.build({
    entryPoints: ['site/main.tsx', 'site/site.css'],
    outdir: path.join(out, 'assets'),
    entryNames: '[name]-[hash]',
    absWorkingDir: root,
    bundle: true,
    format: 'esm',
    target: 'es2023',
    minify: true,
    metafile: true,
    define: { 'process.env.NODE_ENV': '"production"' },
    alias: { react: 'preact/compat', 'react-dom': 'preact/compat' },
    tsconfigRaw: {
      compilerOptions: {
        jsx: 'react-jsx',
        paths: {
          '@/components/motion/*': [path.join(root, 'components/motion/*')],
          '@/components/ui/*': [path.join(finui, 'components/ui/*')],
          '@/lib/*': [path.join(root, 'lib/*')],
        },
      },
    },
    plugins: [modules(finui)],
    logLevel: 'error',
    banner: { js: '/*! With code of others: see third-party.txt on this site. */' },
  });
  fs.writeFileSync(path.join(out, 'third-party.txt'), notice(metafile));
  const entries = Object.entries(metafile.outputs).filter(([, { entryPoint }]) => entryPoint);
  return new Map(entries.map(([file, { entryPoint }]) => [path.basename(entryPoint), path.relative(out, path.join(root, file))]));
}

export async function build(folder, { finui: checkout = process.env.FINUI_DIR || path.join(root, '../finui') } = {}) {
  const out = path.resolve(folder);
  const finui = path.resolve(checkout);
  if (!fs.existsSync(path.join(finui, 'registry.json'))) throw new Error(`no FinUI checkout at ${finui} (put it beside FinMotion, or set FINUI_DIR)`);

  const reader = (dir) => (file) => fs.readFileSync(path.join(dir, file), 'utf8');
  const read = reader(root);
  const readUi = reader(finui);
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    fs.writeFileSync(path.join(out, file), text);
  };
  const copy = (from, to) => fs.cpSync(from, path.join(out, to), { recursive: true });

  const registry = JSON.parse(read('registry.json'));
  const shipped = [...listed(registry), 'registry.json', 'LICENSE'];
  for (const file of shipped) copy(path.join(root, file), `finmotion/${file}`);
  const css = {
    'finmotion/finmotion.css': joined(registry, read),
    'finui/finui.css': joined(JSON.parse(readUi('registry.json')), readUi),
  };
  for (const [file, text] of Object.entries(css)) write(file, text);
  const fonts = new Set([...readUi('base.css').matchAll(/fonts\/([A-Za-z0-9._-]+)/g)].map(([, font]) => font));
  for (const font of fonts) copy(path.join(finui, 'fonts', font), `finui/fonts/${font}`);
  for (const logo of LOGOS) copy(path.join(root, 'site', logo), `site/${logo}`);

  const built = await bundle(out, finui);
  // A stylesheet that keeps its name, since the installer fetches it by that, is told from an older one by its query.
  for (const [file, text] of Object.entries(css)) built.set(file, `${file}?v=${createHash('sha256').update(text).digest('hex').slice(0, 10)}`);
  write('index.html', filledIn(read('site/index.html'), built));
  write('install.sh', read('tools/install.sh').replace('@FILES@', [...shipped, 'finmotion.css'].join(' ')));
}

/** The page without its comments, and with the built files in place of those it names. */
const filledIn = (html, built) => html
  .replace(/\s*<!--[\s\S]*?-->/g, '')
  .replace(/(?<=<(?:link rel="stylesheet" href|script type="module" src)=")[^"]+/g, (file) => {
    if (!built.has(file)) throw new Error(`site/index.html names ${file}, which was not built`);
    return built.get(file);
  });

if (import.meta.main) {
  const [, , folder] = process.argv;
  if (!folder) {
    console.error('node tools/build-site.mjs <folder>');
    process.exit(1);
  }
  await build(folder);
  console.log(`✓ the site is in ${folder}`);
}
