// @tonylxm/button v0.2.0. shadcn base-nova button with the tactile press and a pending state. Needs @tonylxm/tactile, @tonylxm/use-press and @tonylxm/use-show-delay.
"use client"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { usePress } from "@/registry/default/hooks/use-press"
import { useShowDelay } from "@/registry/default/hooks/use-show-delay"
import { buttonVariants } from "@/registry/default/ui/button-variants"

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Waiting on the action this button started. Presses stop at once; the spinner shows only if the wait lasts. */
    pending?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  pending,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  const press = usePress(props)
  // Longer than skeleton's 150ms: a typical error or validation answer (100-250ms) must not show it.
  const busy = useShowDelay(Boolean(pending), { delay: 300, minDuration: 300 })
  const tracksPending = pending !== undefined

  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), tracksPending && "relative", className)}
      disabled={disabled || pending}
      // Native disabled would dim the button (a flash on every quick answer) and drop focus.
      // Base UI's focusable mode blocks clicks and Enter via aria-disabled instead.
      focusableWhenDisabled={focusableWhenDisabled || (pending && !disabled)}
      aria-busy={pending || undefined}
      {...props}
      {...press}
    >
      {tracksPending ? (
        <>
          {/* opacity, not visibility: the label stays the accessible name while the spinner shows. */}
          <span
            data-slot="button-label"
            className={cn(
              "inline-flex items-center justify-center gap-[inherit] transition-opacity duration-(--duration-fast)",
              busy && "opacity-0"
            )}
          >
            {children}
          </span>
          {busy && (
            <span
              data-slot="button-spinner"
              aria-hidden
              className="absolute inset-0 grid place-items-center animate-[tactile-fade-in_var(--duration-fast)]"
            >
              <svg viewBox="0 0 24 24" fill="none" className="size-4 motion-safe:animate-spin">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
          )}
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button }
