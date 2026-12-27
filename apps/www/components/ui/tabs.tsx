/*! @license MIT | baseui-cn/tabs | https://baseui-cn.com */
"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import type React from "react"
import { cn } from "@/lib/utils"

export type TabsVariant = "default" | "underline" | "line"

export function Tabs({ className, ...props }: TabsPrimitive.Root.Props): React.ReactElement {
  return (
    <TabsPrimitive.Root
      className={cn(
        "min-w-0 max-w-full flex flex-col gap-2 data-[orientation=vertical]:flex-row",
        className
      )}
      data-bcn="tabs"
      data-slot="tabs"
      {...props}
    />
  )
}

export function TabsList({
  variant = "default",
  className,
  children,
  ...props
}: TabsPrimitive.List.Props & {
  variant?: TabsVariant
}): React.ReactElement {
  const resolvedVariant = variant === "line" ? "underline" : variant

  return (
    <TabsPrimitive.List
      className={cn(
        "min-w-0 max-w-full shrink-0 relative z-0 flex w-fit items-center justify-center gap-x-0.5 text-muted-foreground",
        "data-[orientation=vertical]:flex-col",
        resolvedVariant === "default"
          ? "rounded-md p-0.5"
          : "data-[orientation=vertical]:px-1 data-[orientation=horizontal]:py-1",
        className
      )}
      data-bcn="tabs"
      data-slot="tabs-list"
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        className={cn(
          "transition-[width,translate] duration-160 motion-reduce:transition-none absolute bottom-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) -translate-y-(--active-tab-bottom)",
          resolvedVariant === "underline"
            ? "z-10 bg-accent-foreground data-[orientation=horizontal]:h-0.5 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:-translate-x-px data-[orientation=horizontal]:translate-y-px"
            : "-z-1 rounded-sm bg-muted"
        )}
        data-bcn="tabs"
        data-slot="tab-indicator"
      />
    </TabsPrimitive.List>
  )
}

export function TabsTab({ className, ...props }: TabsPrimitive.Tab.Props): React.ReactElement {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "box-border rounded-lg text-sm/5 font-medium transition-[color,background-color] duration-100 motion-reduce:transition-none min-h-9 gap-1.5 border-0 px-3 py-2 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:min-h-11 pointer-coarse:min-w-11 forced-colors:data-[active]:outline-1 forced-colors:data-[active]:-outline-offset-1 forced-colors:data-[active]:outline-[CanvasText] relative flex shrink-0 grow cursor-pointer items-center justify-center whitespace-nowrap text-muted-foreground data-disabled:text-muted-foreground data-disabled:opacity-50 data-disabled:pointer-events-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-active:text-foreground [@media(hover:hover)]:not-data-disabled:hover:text-foreground",
        className
      )}
      data-bcn="tabs"
      data-slot="tabs-tab"
      {...props}
    />
  )
}

export function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props): React.ReactElement {
  return (
    <TabsPrimitive.Panel
      className={cn(
        "min-w-0 outline-none focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] flex-1",
        className
      )}
      data-bcn="tabs"
      data-slot="tabs-content"
      {...props}
    />
  )
}

export { TabsPrimitive, TabsTab as TabsTrigger, TabsPanel as TabsContent }
