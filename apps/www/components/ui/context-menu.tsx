/*! @license MIT | baseui-cn/context-menu | https://baseui-cn.com */
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  return <ContextMenuPrimitive.Root data-bcn="context-menu" data-slot="context-menu" {...props} />
}

function ContextMenuPortal({ ...props }: ContextMenuPrimitive.Portal.Props) {
  return (
    <ContextMenuPrimitive.Portal
      data-bcn="context-menu"
      data-slot="context-menu-portal"
      {...props}
    />
  )
}

function ContextMenuTrigger({ className, ...props }: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-bcn="context-menu"
      data-slot="context-menu-trigger"
      className={cn("select-none [-webkit-touch-callout:none]", className)}
      {...props}
    />
  )
}

function ContextMenuContent({
  align,
  alignOffset,
  side,
  sideOffset,
  className,
  positionerProps,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<ContextMenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    positionerProps?: Omit<ContextMenuPrimitive.Positioner.Props, "children">
  }) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        {...positionerProps}
      >
        <ContextMenuPrimitive.Popup
          data-bcn="context-menu"
          data-slot="context-menu-content"
          className={cn(
            "relative box-border max-w-(--available-width) rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] text-sm/5 wrap-anywhere origin-(--transform-origin) outline-none transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none min-w-[min(--spacing(48),var(--available-width))] max-h-[min(var(--available-height),--spacing(92))] overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-1 p-1 [--menu-gap:--spacing(2)] [--menu-indicator:--spacing(4)] border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  )
}

function ContextMenuGroup({ ...props }: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-bcn="context-menu" data-slot="context-menu-group" {...props} />
}

function ContextMenuLabel({ ...props }: React.ComponentProps<typeof DropdownMenuLabel>) {
  return <DropdownMenuLabel data-bcn="context-menu" data-slot="context-menu-label" {...props} />
}

function ContextMenuItem({ ...props }: React.ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem data-bcn="context-menu" data-slot="context-menu-item" {...props} />
}

function ContextMenuCheckboxItem({
  ...props
}: React.ComponentProps<typeof DropdownMenuCheckboxItem>) {
  return (
    <DropdownMenuCheckboxItem
      data-bcn="context-menu"
      data-slot="context-menu-checkbox-item"
      {...props}
    />
  )
}

function ContextMenuRadioGroup({ ...props }: React.ComponentProps<typeof DropdownMenuRadioGroup>) {
  return (
    <DropdownMenuRadioGroup
      data-bcn="context-menu"
      data-slot="context-menu-radio-group"
      {...props}
    />
  )
}

function ContextMenuRadioItem({ ...props }: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  return (
    <DropdownMenuRadioItem data-bcn="context-menu" data-slot="context-menu-radio-item" {...props} />
  )
}

function ContextMenuSeparator({ ...props }: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return (
    <DropdownMenuSeparator data-bcn="context-menu" data-slot="context-menu-separator" {...props} />
  )
}

function ContextMenuShortcut({ ...props }: React.ComponentProps<typeof DropdownMenuShortcut>) {
  return (
    <DropdownMenuShortcut data-bcn="context-menu" data-slot="context-menu-shortcut" {...props} />
  )
}

function ContextMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub data-bcn="context-menu" data-slot="context-menu-sub" {...props} />
}

function ContextMenuSubTrigger({ ...props }: React.ComponentProps<typeof DropdownMenuSubTrigger>) {
  return (
    <DropdownMenuSubTrigger
      data-bcn="context-menu"
      data-slot="context-menu-sub-trigger"
      {...props}
    />
  )
}

function ContextMenuSubContent({ ...props }: React.ComponentProps<typeof DropdownMenuSubContent>) {
  return (
    <DropdownMenuSubContent
      data-bcn="context-menu"
      data-slot="context-menu-sub-content"
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuPortal,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
}
