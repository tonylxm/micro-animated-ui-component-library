# Changelog

## 0.2.0 (unreleased)
- New `menu`: Base UI menu for site navigation. The hamburger's bars morph into an X (200ms, transform only) and turn back as soon as closing starts. The panel opens from the trigger's corner (opacity, 6px drop, 0.98 scale, 200ms) with items rising 4px, 30ms apart, and closes in 120ms; it unmounts only after the exit ends. Transitions, not keyframes, so rapid toggling retargets instead of sticking. Not modal, links close it on click. `aria-current="page"` shows as medium weight with a trailing dot, not the hover fill, so the current page and the hovered item never look alike. Reduced motion: fade only.
- `tactile`: the install no longer edits the main CSS. It wrote `@import "./styles/tactile.css"`, which is only right when the main CSS is `src/index.css` (Vite); Astro (`src/styles/global.css`) and Next (`src/app/globals.css`) builds then failed to resolve it. No single path works in all three (tsconfig aliases fail under `@tailwindcss/postcss`), so the install now prints the import for each stack. Existing projects: check the import points at `src/styles/tactile.css` and delete any duplicate.
- New `accordion`: Base UI accordion whose panels animate height and opacity on `--ease-slide`, retargeting mid-flight. Panels default to `hiddenUntilFound`, so closed text stays in server HTML and find-in-page opens it. Reduced motion keeps the fade and drops the height and chevron motion.
- `button`: new `pending` prop. Swapping the label for "Saving" while pending flashed on every fast answer (a sign-in error, a spam click). Now the label never changes: presses and Enter-to-submit are blocked at once (Base UI `focusableWhenDisabled`, so focus stays and nothing dims), `aria-busy` is set, and a spinner overlays the label only after 300ms, held at least 300ms. Width never changes.
- `button`: the default variant showed a light line along its bottom edge at 125-175% zoom (its fill stopped at the padding box and antialiased apart from the same-colour border). It now fills under the border. Other variants are unchanged.
- New `use-show-delay` hook: the delay-and-hold timing, moved out of `skeleton`. `useSkeleton` keeps its API and defaults.

## 0.1.6 (unreleased)
- `button`: `buttonVariants` moves to its own `button-variants.ts` (no `"use client"`). The `"use client"` added below made server components throw "Attempted to call buttonVariants() from the server". Import `buttonVariants` from `button-variants`, `Button` from `button`.

## 0.1.5 (unreleased)
- `button`: reduced motion still scaled the pressed button to 0.97, because `not-aria-[haspopup]` raised the press rule above `motion-reduce`. The reduced rule now matches it.
- `button`: the default variant showed a light ring (its transparent border exposed the page through `bg-clip-padding`), and its `hover:bg-primary/90` hover blended with the page, so it shifted between light and dark pages. It now has `border-primary` and an opaque `color-mix` hover.
- `button`, `skeleton`: add `"use client"`, so Next.js server components can import them.

## 0.1.4 (2026-11-28)
- Install is one command: `shadcn add <Worker URL>/r/button.json`. Dependencies between items are full URLs, so projects no longer edit `components.json` first. Source of every item is unchanged.
- `tactile`: the install adds `@import "./styles/tactile.css"` to the project's main CSS. Before, that was a manual step.
- Gallery copy button shows the URL command.

## 0.1.3 (2026-11-21)
- New `use-press` hook. A quick tap or trackpad click lasts 15-40ms, shorter than the press-in, so the 0.97 press barely showed. It now holds the pressed look for at least 90ms. On touch it also no longer lingers as sticky `:active`.
- `button`, `tabs`, `segmented-control`: pressed styles key off `data-down` (set by `use-press`) instead of `:active`. They install `use-press` automatically.

## 0.1.2 (fixes)
- `sliding-indicator`: the pill ignored reduced motion (it still slid over 280ms). `segmented-control` shares it.
- `skeleton`: `useSkeleton` restarted its minimum hold when the skeleton appeared, so it held longer than asked.

## 0.1.2 (2026-11-21)
- `tactile`: remove `--ease-pop`, it duplicated `--ease-spring` on a change too small to see.
- `tabs`, `segmented-control`: the press squish releases on `--ease-spring`.

## 0.1.1 (2026-11-21)
- `tactile`: add `--ease-slide` (no overshoot) for anything that travels across a container.
- `tabs`, `sliding-indicator`: the pill uses `--ease-slide`. With `--ease-spring` it overshot the list edge by about 22px on a long move.

## 0.1.0 (2026-11-21)
- `tactile`, `button`, `tabs`, `sliding-indicator`, `segmented-control`, `skeleton`, with examples.
