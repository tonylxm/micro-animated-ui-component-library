// @tonylxm/menu v0.1.1. Base UI menu for site navigation: a hamburger that morphs into an X, and a panel that drops open from it. Needs @tonylxm/tactile.
"use client"
import type * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { cn } from "@/lib/utils"

// Not modal by default: a nav menu shouldn't lock page scroll or swallow the outside click that closes it.
function Menu({ modal = false, ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="menu" modal={modal} {...props} />
}

// Hamburger whose bars meet in an X while the menu is open. data-popup-open drops as soon as closing starts,
// so the X turns back while the panel is still leaving. Reduced motion swaps the icon with no rotation.
function MenuIcon({ className, ...props }: React.ComponentProps<"svg">) {
  const bar = cn(
    "[transform-box:fill-box] origin-center",
    "motion-safe:transition-[translate,rotate] motion-safe:duration-200 motion-safe:ease-out"
  )
  return (
    <svg
      data-slot="menu-icon"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden
      className={cn("size-[18px]", className)}
      {...props}
    >
      <path d="M3 6h12" className={cn(bar, "group-data-popup-open/menu-trigger:translate-y-[3px] group-data-popup-open/menu-trigger:rotate-45")} />
      <path d="M3 12h12" className={cn(bar, "group-data-popup-open/menu-trigger:-translate-y-[3px] group-data-popup-open/menu-trigger:-rotate-45")} />
    </svg>
  )
}

// select-none and touch-manipulation: rapid taps on an icon-only button otherwise select nearby text or zoom.
function MenuTrigger({ className, children, "aria-label": ariaLabel = "Menu", ...props }: MenuPrimitive.Trigger.Props) {
  return (
    <MenuPrimitive.Trigger
      data-slot="menu-trigger"
      aria-label={children ? undefined : ariaLabel}
      className={cn(
        "group/menu-trigger inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-foreground outline-none",
        "touch-manipulation select-none [-webkit-tap-highlight-color:transparent]",
        "transition-[background-color] duration-(--duration-fast) ease-out hover:bg-accent data-popup-open:bg-accent",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children ?? <MenuIcon />}
    </MenuPrimitive.Trigger>
  )
}

// Opens from the trigger's corner (Base UI's --transform-origin follows collision flips): 200ms in, 120ms out.
// Base UI keeps it mounted until the exit transition ends, and a reopen mid-exit retargets from where it is.
function MenuPopup({
  className,
  side = "bottom",
  align = "end",
  sideOffset = 8,
  positionerProps,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> & {
    positionerProps?: MenuPrimitive.Positioner.Props
  }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        {...positionerProps}
        className={cn("z-50 outline-none", positionerProps?.className)}
      >
        <MenuPrimitive.Popup
          data-slot="menu-popup"
          className={cn(
            "group/menu-popup flex w-48 origin-(--transform-origin) flex-col rounded-2xl border border-border bg-popover p-2 text-sm text-popover-foreground shadow-[0_8px_30px_rgb(0_0_0/0.1)] outline-none select-none",
            "transition-[opacity,translate,scale] duration-200 ease-out data-ending-style:duration-120",
            "data-starting-style:opacity-0 data-ending-style:opacity-0",
            "motion-safe:data-starting-style:-translate-y-1.5 motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

// Items rise 4px in 30ms apart while the panel opens. On close they leave with the panel, no stagger.
const itemClass = cn(
  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left outline-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  // Current page gets weight and a trailing dot, not the fill: sharing the hover fill showed two highlighted items.
  "aria-[current=page]:font-medium aria-[current=page]:after:ml-auto aria-[current=page]:after:size-1.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-current aria-[current=page]:after:content-['']",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out",
  "motion-safe:group-data-starting-style/menu-popup:translate-y-1 motion-safe:group-data-starting-style/menu-popup:opacity-0",
  "nth-2:delay-30 nth-3:delay-60 nth-4:delay-90 nth-5:delay-120 nth-6:delay-150 nth-[n+7]:delay-180"
)

// Closes the menu on click (Base UI's LinkItem doesn't by default), so client-routed links don't leave it open.
function MenuLink({ className, closeOnClick = true, ...props }: MenuPrimitive.LinkItem.Props) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="menu-link"
      closeOnClick={closeOnClick}
      className={cn(itemClass, className)}
      {...props}
    />
  )
}

function MenuItem({ className, ...props }: MenuPrimitive.Item.Props) {
  return <MenuPrimitive.Item data-slot="menu-item" className={cn(itemClass, className)} {...props} />
}

export { Menu, MenuTrigger, MenuIcon, MenuPopup, MenuLink, MenuItem }
