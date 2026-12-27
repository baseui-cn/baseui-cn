/*! @license MIT | baseui-cn/accordion | https://baseui-cn.com */
"use client"

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDownIcon } from "lucide-react"
import type React from "react"
import { cn } from "@/lib/utils"

export function Accordion(props: AccordionPrimitive.Root.Props): React.ReactElement {
  return <AccordionPrimitive.Root data-bcn="accordion" data-slot="accordion" {...props} />
}

export function AccordionItem({
  className,
  ...props
}: AccordionPrimitive.Item.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Item
      className={cn("border-b border-border last:border-b-0", className)}
      data-bcn="accordion"
      data-slot="accordion-item"
      {...props}
    />
  )
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "box-border rounded-lg text-sm/5 font-medium transition-[color,background-color] duration-100 motion-reduce:transition-none [&:not([data-size])]:min-h-9 [&:not([data-size])]:text-start disabled:cursor-not-allowed data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:min-h-11 pointer-coarse:min-w-11 gap-4 py-4 flex flex-1 cursor-pointer items-start justify-between text-foreground disabled:text-muted-foreground data-disabled:text-muted-foreground disabled:pointer-events-none data-disabled:pointer-events-none data-panel-open:*:data-[slot=accordion-indicator]:rotate-180 [@media(hover:hover)]:not-data-disabled:hover:underline underline-offset-4",
          className
        )}
        data-bcn="accordion"
        data-slot="accordion-trigger"
        {...props}
      >
        {children}
        <ChevronDownIcon
          className="size-4 transition-transform duration-160 motion-reduce:transition-none pointer-events-none shrink-0 translate-y-0.5 text-muted-foreground"
          data-bcn="accordion"
          data-slot="accordion-indicator"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionPanel({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props): React.ReactElement {
  return (
    <AccordionPrimitive.Panel
      className="text-sm/5.5 transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none h-(--accordion-panel-height) overflow-hidden text-muted-foreground data-ending-style:h-0 data-starting-style:h-0"
      data-bcn="accordion"
      data-slot="accordion-panel"
      {...props}
    >
      <div className={cn("pb-4", className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}

export { AccordionPrimitive, AccordionPanel as AccordionContent }
