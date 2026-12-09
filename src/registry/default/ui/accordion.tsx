// @tonylxm/accordion v0.1.0. Base UI accordion whose panels flow open and closed. Needs @tonylxm/tactile.
"use client"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b border-border last:border-b-0", className)}
      {...props}
    />
  )
}

// Header renders an h3. Pass `render={<h2 />}` (or another level) to fit the page outline.
function AccordionTrigger({
  className,
  children,
  headerProps,
  ...props
}: AccordionPrimitive.Trigger.Props & { headerProps?: AccordionPrimitive.Header.Props }) {
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" {...headerProps} className={cn("flex", headerProps?.className)}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group -mx-2 flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md px-2 py-4 text-left font-medium outline-none",
          "transition-[color] duration-(--duration-fast) ease-out hover:text-foreground/80",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-(--duration-slide) ease-(--ease-slide) group-data-panel-open:rotate-180 motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

// hiddenUntilFound defaults on: Base UI otherwise unmounts closed panels, which drops their text from
// server-rendered HTML (search engines, find-in-page). Height animates through Base UI's measured
// --accordion-panel-height, so retargeting mid-flight works. Reduced motion keeps the fade, drops the height.
function AccordionPanel({
  className,
  children,
  hiddenUntilFound = true,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-panel"
      hiddenUntilFound={hiddenUntilFound}
      className={cn(
        "h-(--accordion-panel-height) overflow-hidden",
        "transition-[height,opacity] duration-(--duration-slide) ease-(--ease-slide)",
        "data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0",
        "motion-reduce:transition-[opacity]",
        className
      )}
      {...props}
    >
      <div className="pb-4">{children}</div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionPanel }
