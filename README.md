# Tactile UI

A personal shadcn registry: Base UI components with motion that feels physical, plus a gallery that runs on
the same components. Motion and depth rules: [docs/tactile.md](docs/tactile.md).

## Items

| Item | What it is | Inspired by |
|---|---|---|
| `tactile` | Motion and depth tokens (`src/styles/tactile.css`) | Your design notes, motion.md |
| `button` | Raised button, quick press, slower spring release, `pending` with a delayed spinner | shadcn base-nova, sevenui, coss |
| `tabs` | Base UI tabs with a sliding spring pill | Base UI demo |
| `segmented-control` | Single-choice toggle group that always keeps a value | coss, Milly |
| `sliding-indicator` | The pill behind segmented control, also for links and radios | Milly |
| `menu` | Base UI nav menu, hamburger morphs to an X, panel drops open with staggered items | cobal-studio mobile nav |
| `accordion` | Base UI accordion, panels flow open and closed, hidden until found | Base UI demo |
| `skeleton` | Synced shimmer and `useSkeleton` (150ms delay, 300ms hold) | cubby-ui |
| `use-show-delay` | The delay-and-hold timing behind `useSkeleton` and the button spinner | Written from scratch |

Everything is written from the idea, not copied. Base UI handles behavior and accessibility.

## Use in a project

One command, no `components.json` edit:

```bash
pnpm dlx shadcn@latest add https://micro-animated-ui-component-library.tonylim.workers.dev/r/button.json
```

It installs the item and its dependencies (`use-press`, `use-show-delay`, `tactile`). Swap `button` for any item name.

The first install of `tactile` also needs one import in your main CSS, after the shadcn theme. The path depends on where that file lives, so the install prints it instead of guessing:

| Main CSS | Import |
|---|---|
| `src/index.css` (Vite) | `@import "./styles/tactile.css";` |
| `src/styles/global.css` (Astro) | `@import "./tactile.css";` |
| `src/app/globals.css` (Next) | `@import "../styles/tactile.css";` |

Needs a shadcn project on the `base-nova` style (Base UI) with Tailwind 4. If shadcn asks to overwrite an existing `button.tsx`, answer yes or pass `-o`.

Installed files are copies the project owns. Each file's first line names its item and version, so you can
tell what a project has against [CHANGELOG.md](CHANGELOG.md).

## Develop

| Command | Does |
|---|---|
| `pnpm dev` | Gallery at localhost:5173 (serves `/r/*.json` too). |
| `pnpm registry:build` | Builds `registry.json` into `public/r/` |
| `pnpm exec shadcn registry validate` | Checks the registry |
| `pnpm build` | Registry, typecheck, static site in `dist/` |
| `pnpm test:e2e` | Playwright at phone width: overflow, keyboard, reduced motion, layout shift |

Layout: `src/registry/default/` ships (ui, styles, examples). `src/site/` is the gallery only and never ships.
