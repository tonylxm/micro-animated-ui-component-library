// @tonylxm/button v0.1.6. shadcn base-nova button with the tactile press. Needs @tonylxm/tactile and @tonylxm/use-press.
"use client"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { usePress } from "@/registry/default/hooks/use-press"
import { buttonVariants } from "@/registry/default/ui/button-variants"

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const press = usePress(props)
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      {...press}
    />
  )
}

export { Button }
