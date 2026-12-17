# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

FinMotion is how FinUI moves, put on top of it. **FinUI is not an animation library** (the owner's words, 2026-10-05):
its components are still and plain and complete without FinMotion, and nothing of FinMotion may move back into FinUI,
except FinUI's own animated icons, which stay there. FinMotion is an extra: an app loads `finmotion.css` after FinUI's
stylesheet and renders `<Motion>` once (a page without React calls `motion()`), and the FinUI components it has a part for
(`parts/`) move. It is TypeScript and React 19 that people copy into their project, in the spirit of shadcn/ui; FinStats
and the site run it on Preact under React's name, so it uses only what both have.

Four repositories, side by side under `~/projects`:

- `finui`: the components (`github.com/finstats/finui`). FinMotion never changes it and never imports from it.
- `finmotion`: this one.
- `docs`: the documentation of all three (`github.com/finstats/docs`); see below.
- `finstats`: the app, which **always wears FinMotion** (the owner's decision). It is built with this repository as a Rust
  package (`Cargo.toml`, `rust/`: the stylesheets and the registry, and `DIR`, where its source is for FinStats to bundle),
  by commit, as it is with FinUI: a change is pushed here first, and then FinStats' `Cargo.toml` names the new commit.
  `main` publishes the site, so work that waits for a FinStats release goes to the branch `dev`.

## Documentation lives in the docs repository

**Every page of documentation is written in `github.com/finstats/docs`** (checked out beside FinMotion as `../docs`; MkDocs,
published at <https://finstats.no/finmotion/>), never in this repository (the owner's decision,
2026-10-07). The README stays a short landing page: what FinMotion is, the links to its site and to the docs, the one install
line and the licence. The examples (`examples/`) stay here, where they are type-checked: the site draws them and
the docs take their source from them. A change that a page describes (an install line, an option, a rule a user of FinMotion relies on)
comes with a commit in `../docs` in the same sitting; its `main` publishes, so for FinMotion, whose site publishes on every
push, the page goes to `main` there when the change goes to `main` here. Read `../docs/CLAUDE.md` before writing there.

## How we work: TDD

The same rule as FinStats: **every change is written test-first** (Red–Green–Refactor). One small failing test for the
next slice, seen to fail for the right reason; the least code that passes; then the clean-up with the bar green.

**Tests are never in this repository** (the owner's rule: tests are not pushed to any GitHub repository (FinStats,
FinUI or FinMotion), and a rule checker counts as one). They live in `qa/`, git-ignored here and a private repository of its own, as FinStats' `qa/` is:
pure rules (a spring, a plan of keyframes, a pace) and what FinMotion takes for granted of FinUI (the classes it looks
for, held against `../finui`) in `qa/test/*.test.mjs` (`node --test`), and what only a browser can show in its
`*-browser.test.mjs`: every part on FinUI's real components and every React piece, on Preact and on React 19, redrawn
halfway through. FinStats' QA browser stage looks again, where FinStats wears FinMotion. The rule checker (`qa/check.mjs`) is QA too and lives there as well. `qa/README.md`
holds the QA repository's address, which is a secret: never copy it anywhere else. Every QA change is committed and
pushed there.

## Commands

```sh
qa/run.sh                         # the rule checker (qa/check.mjs), then the tests in qa/test/ (qa/ is git-ignored here)
qa/run.sh test                    # the tests only
../finstats/qa/run.sh finmotion   # this QA, and that finstats is built with this commit
npm ci                            # the toolchain (TypeScript, esbuild, Preact, React), pinned; nothing of it ships
npm run check                     # the types, FinUI's in ../finui among them
node tools/build-site.mjs <dir>   # the site into <dir>, with FinUI from ../finui (or FINUI_DIR); serve <dir> to see it
```

What ships has no build step of its own and no dependency but React: whoever copies it bundles it with their app.

## Layout

```
lib/springs.ts          the four springs: physics, simulated once, compiled to linear() curves and times (pure)
lib/springs.css         those springs as tokens, their times paced by --fm-pace; FinMotion's first stylesheet
lib/motion.ts           moving from script: spring(), play(), follower(), flip(), rearranged(), deal(), whenSeen(), pen(), pace()
parts/<name>.ts         one FinUI component's movement: a Part ({ name, selector, enhance(el) → stop }); its CSS and its pure
                        rules (<name>.plan.ts) beside it, where it has any
parts/part.ts           what a part is, and what parts share; parts/index.ts lists them and has motion(root)
components/motion/      for React: <Motion>, <Odometer>, <Deal>, <Flip>, <Presence>, and the hooks (hooks.ts)
examples/<name>.tsx     one complete example for every part and every piece: what a newcomer pastes
registry.json           every file that ships, in the order a page loads the stylesheets
site/                   the site (https://finmotion.finstats.no/): an app made of FinUI, wearing FinMotion; not shipped
tools/build-site.mjs    builds it with esbuild into plain files (.github/workflows/pages.yml)
```

The root keeps only the repository's own files (README, CLAUDE.md, LICENSE, package.json, tsconfig.json, registry.json). Code
lives in folders; there is no `test/` (tests are in `qa/`, which is not part of this repository).

Inside `lib/`, `parts/` and `components/` imports are relative and without an extension, so a copied folder works anywhere;
`examples/` and `site/` import by the alias a user has (`@/components/motion/odometer`, `@/components/ui/button`).

The site is not FinMotion: it imports FinUI and is never copied into FinStats. It is hosted on GitHub Pages: static files,
every address relative, so it works at the root and in a folder. Its `site.css` only lays out what FinUI draws (`site-`
classes, no colour, edge or type of its own). Every part and piece in `registry.json` has its page in `site/pages.ts` and its
example in `examples/`; a new one gets both in the same change.

## The rules

- **Four springs, and nothing timed by hand.** Every movement takes its time from `--spring-settle | -snap | -drift |
  -glide` (CSS) or `spring()` / `play()` / `gap()` (script). A time written as a number ignores FinUI's Motion choice and
  reduced motion. Only an endless loop keeps a rhythm of its own. Leaving is `{ leaving: true }`: a third of the spring,
  speeding up.
- **FinUI's Motion choice is the pace.** FinUI's presets say Quick, Slow or Off through `--ease`; `pace()` turns that into
  `--fm-pace` (`--ease` ÷ 150 ms), which multiplies every spring's time. Never read a preset any other way.
- **Reduced motion stills everything**, above anything a page or a script set (`--fm-pace: 0 !important`).
- **A part moves what FinUI draws.** It finds its component by FinUI's own classes, listens to what the component already
  does (a click, an attribute changing, children arriving) and never asks FinUI to change. If a movement cannot be done that
  way, say so rather than reaching into FinUI.
- **React owns its nodes.** A part may play an animation, set an attribute (`data-fm-…`) or a style of its own, or add an
  element of its own (`own()`); it never removes, replaces or moves an element React drew, never changes a text, and never
  adds a class to one (React rewrites the whole attribute). It must stand a redraw at any moment, halfway through a movement
  too, and a page that marks or unmarks an element while it stands. What it answers from `enhance()` takes away everything it
  added. A figure rolls under reels laid over it, its text true all the while; they are gone when it rests.
- **React draws after the event.** A click is heard before React has answered it, so a part never reads the result in the
  event: it watches for the change (a MutationObserver runs before the next paint). What has to be known from before a change
  (where the rows stood) is kept noted.
- **A phone's sheets are FinUI's to move** (the owner's decision, 2026-12-14): FinUI's `sheet` and the phone menu
  (`.fui-sheet`, `.fui-mobile-nav__sheet`) slide as FinUI slides them. No part, stylesheet or script here reaches them or
  anything that changes their `translate`; `qa/test/finui.test.mjs` holds it. The `drawer` from the bottom is another
  component, and FinMotion's `drawer` part moves it.
- **What a person did moves at once; what arrives is opt-in.** A part answering a press, a sort or a drag is always on. An
  entrance or a flourish (rows dealt in, a poster developing, a header gathering) waits for an `fm-` class the page adds,
  because FinStats redraws its pages, and a flourish on every redraw is noise.
- **Animate an element once it is in the page**: one not yet placed has no style to read (`spring()` reads the page's
  then). In React that is a layout effect. An entrance starts before the first paint, so nothing is seen whole and then
  drawn in.
- **FinUI's tokens for every colour**: FinMotion names none of its own; **classes are `fui-` (FinUI's) or `fm-` (its
  own)**; **imports stay inside FinMotion**, but for React in `components/motion/`. `qa/check.mjs` holds all three.
- No `innerHTML`, nor any other way to make markup of data, as in FinUI and FinStats.
- **The React pieces are what the library could already do**, named after it: no movement is only for React.

## Logos

The logos' masters, their PNGs and the brand guidelines live in the branding repository (`../FinBranding`).
This repository keeps byte-identical copies of the three SVGs it serves, `site/logo.svg`, `site/mark-light.svg` and `site/mark-dark.svg`: the rounded tile for the README and the favicon, the bare marks for the site's top bar. A logo changes
there first and is copied here in the same sitting; no other logo file (a `logo/` folder of PNGs) belongs here.

## No em-dashes

**No em-dash is used anywhere in the fin\* repositories on GitHub** (FinStats, FinUI, FinMotion): not in code, comments,
UI text, docs or commit messages (the owner's decision, 2026-10-07). Where a sentence wants one, rewrite the sentence: a
full stop, a colon, a semicolon, commas, parentheses or a joining word. Another dash in its place (a hyphen, an en dash,
two hyphens) or an escape for the character is not a rewrite.

## Git conventions

The same as FinStats:

- Conventional-commit subjects with a scope where one fits: `feat(core):`, `feat(toggle):`, `fix(drawer):`, `docs:`,
  `chore:`. The scope is the part or `core`. The subject says what changed; the body says why.
- **No LLM attribution of any kind**: no `Co-Authored-By:` for Claude or any model, no session link, no "Generated with…"
  line, in a commit message or anywhere else, whatever a tool defaults to.
- One logical change per commit, standing on its own; commit as work lands.
- **Never push unless explicitly told to.**
- One commit identity, the repository's usual author.

## Licensing

GPL-3.0-only, as FinUI and FinStats (`LICENSE`). What ships depends on React alone; the toolchain in `package.json` is pinned and
ships in nothing.
