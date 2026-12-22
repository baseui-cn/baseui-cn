/*! @license MIT | baseui-cn/popover | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-bcn="popover" data-slot="popover" {...props} />
}

function PopoverTrigger({ className, ...props }: PopoverPrimitive.Trigger.Props) {
  return (
    <PopoverPrimitive.Trigger
      data-bcn="popover"
      data-slot="popover-trigger"
      className={cn(
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:inline-flex pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:items-center pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-h-11 pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-w-11",
        className
      )}
      {...props}
    />
  )
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  positionerProps,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    positionerProps?: Omit<PopoverPrimitive.Positioner.Props, "children">
  }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
        {...positionerProps}
      >
        <PopoverPrimitive.Popup
          data-bcn="popover"
          data-slot="popover-content"
          className={cn(
            "relative box-border max-w-(--available-width) max-h-(--available-height) rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] text-sm/5 wrap-anywhere origin-(--transform-origin) outline-none transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] data-[instant=group]:transition-none data-[instant=trigger-change]:transition-none motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none flex w-72 flex-col gap-4 overflow-y-auto overscroll-contain p-4 border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-bcn="popover"
      data-slot="popover-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-bcn="popover"
      data-slot="popover-title"
      className={cn("text-sm/5 font-semibold", className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-bcn="popover"
      data-slot="popover-description"
      className={cn("text-[0.8125rem]/5 text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger }
