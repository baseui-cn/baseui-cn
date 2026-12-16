/*! @license MIT | baseui-cn/collapsible | https://baseui-cn.com */
"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import type React from "react"
import { cn } from "@/lib/utils"

export function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props): React.ReactElement {
  return <CollapsiblePrimitive.Root data-bcn="collapsible" data-slot="collapsible" {...props} />
}

export function CollapsibleTrigger({
  className,
  ...props
}: CollapsiblePrimitive.Trigger.Props): React.ReactElement {
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        "box-border rounded-lg font-medium [&:not([data-size])]:min-h-9 [&:not([data-size])]:text-start [&:not([data-size])]:text-sm/5 [&:not([data-size])]:transition-[color,background-color] [&:not([data-size])]:duration-100 motion-reduce:transition-none disabled:cursor-not-allowed disabled:text-muted-foreground data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:min-h-11 pointer-coarse:min-w-11 cursor-pointer disabled:pointer-events-none data-disabled:pointer-events-none",
        className
      )}
      data-bcn="collapsible"
      data-slot="collapsible-trigger"
      {...props}
    />
  )
}

export function CollapsiblePanel({
  className,
  ...props
}: CollapsiblePrimitive.Panel.Props): React.ReactElement {
  return (
    <CollapsiblePrimitive.Panel
      className={cn(
        "text-sm/5.5 transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0",
        className
      )}
      data-bcn="collapsible"
      data-slot="collapsible-panel"
      {...props}
    />
  )
}

export { CollapsiblePrimitive, CollapsiblePanel as CollapsibleContent }
