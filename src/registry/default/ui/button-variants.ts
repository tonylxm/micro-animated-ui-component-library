// @tonylxm/button v0.2.0. Class variants for the button, with no "use client" so server components can call buttonVariants().
import { cva } from "class-variance-authority"

// bg-clip-padding is per variant: default fills under its same-colour border, or at fractional zoom
// the two antialias separately and a light seam shows along the edge. Others keep shadcn's padding clip.

// Light from above at rest, nearly flat while pressed (tactile.md: raised buttons).
const RAISED =
  "shadow-(--raised-shadow) inset-shadow-(--raised-highlight) data-down:shadow-(--raised-shadow-pressed) data-down:inset-shadow-(--raised-highlight-pressed)"

// Entering the pressed state (data-down, set by usePress) uses the data-down:* timing, a quick press.
// Leaving it uses the base timing, so the release is slower and springs back.
export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent text-sm font-medium whitespace-nowrap outline-none select-none transition-[scale,translate,box-shadow,background-color,color] duration-(--duration-release) ease-(--ease-spring) data-down:duration-(--duration-press) data-down:ease-out data-down:not-aria-[haspopup]:scale-(--press-scale) data-down:not-aria-[haspopup]:translate-y-px motion-reduce:data-down:not-aria-[haspopup]:scale-100 motion-reduce:data-down:not-aria-[haspopup]:translate-y-0 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:inset-shadow-none aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          `${RAISED} border-primary bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--primary),var(--background)_12%)] data-down:bg-[color-mix(in_oklch,var(--primary),black_12%)]`,
        outline:
          `${RAISED} border-border bg-background bg-clip-padding hover:bg-muted hover:text-foreground data-down:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)] aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50`,
        secondary:
          `${RAISED} bg-secondary bg-clip-padding text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] data-down:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_10%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground`,
        ghost:
          "bg-clip-padding hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 bg-clip-padding text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "bg-clip-padding text-primary underline-offset-4 hover:underline data-down:not-aria-[haspopup]:scale-100 data-down:not-aria-[haspopup]:translate-y-0",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
