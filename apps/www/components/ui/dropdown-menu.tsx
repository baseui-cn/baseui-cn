/*! @license MIT | baseui-cn/dropdown-menu | https://baseui-cn.com */
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-bcn="dropdown-menu" data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return (
    <MenuPrimitive.Portal data-bcn="dropdown-menu" data-slot="dropdown-menu-portal" {...props} />
  )
}

function DropdownMenuTrigger({ className, ...props }: MenuPrimitive.Trigger.Props) {
  return (
    <MenuPrimitive.Trigger
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-trigger"
      className={cn(
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:inline-flex pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:items-center pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-h-11 pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-w-11",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  positionerProps,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    positionerProps?: Omit<MenuPrimitive.Positioner.Props, "children">
  }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        {...positionerProps}
      >
        <MenuPrimitive.Popup
          data-bcn="dropdown-menu"
          data-slot="dropdown-menu-content"
          className={cn(
            "relative box-border max-w-(--available-width) rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] text-sm/5 wrap-anywhere origin-(--transform-origin) outline-none transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] data-[instant=group]:transition-none data-[instant=trigger-change]:transition-none motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none w-(--anchor-width) min-w-[min(--spacing(48),var(--available-width))] max-h-[min(var(--available-height),--spacing(92))] overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-1 p-1 [--menu-gap:--spacing(2)] [--menu-indicator:--spacing(4)] border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-bcn="dropdown-menu" data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "p-2 text-xs/4.5 font-medium text-muted-foreground data-[inset=true]:ps-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  children,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "box-border flex w-full min-w-0 min-h-8 cursor-default items-center gap-(--menu-gap) rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-start text-sm/5 font-normal outline-none select-none data-[inset=true]:ps-8 data-disabled:cursor-not-allowed pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:outline-solid forced-colors:data-popup-open:-outline-offset-2 forced-colors:data-popup-open:outline-[Highlight] [&_[data-slot=menu-item-description]]:block [&_[data-slot=menu-item-description]]:text-xs/4.5 [&_[data-slot=menu-item-description]]:font-normal [&_[data-slot=menu-item-description]]:text-muted-foreground group/menu-item text-popover-foreground data-[highlighted]:bg-muted data-[popup-open]:bg-muted",
        "data-[variant=destructive]:text-destructive",
        "data-[variant=destructive]:data-[highlighted]:bg-destructive/10 data-[disabled]:text-muted-foreground",
        "data-[disabled]:bg-transparent",

        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-(--menu-gap) wrap-anywhere [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 *:data-[slot=menu-item-text]:min-w-0 *:data-[slot=menu-item-text]:flex-1">
        {children}
      </span>
      <span
        className="pointer-events-none ms-auto flex flex-[0_0_var(--menu-indicator)] items-center justify-center [&_svg:not([class*='size-'])]:size-3 group-data-[checked]/menu-item:text-accent-foreground group-data-[disabled]/menu-item:text-muted-foreground"
        aria-hidden="true"
      />
    </MenuPrimitive.Item>
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return (
    <MenuPrimitive.SubmenuRoot data-bcn="dropdown-menu" data-slot="dropdown-menu-sub" {...props} />
  )
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "box-border flex w-full min-w-0 min-h-8 cursor-default items-center gap-(--menu-gap) rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-start text-sm/5 font-normal outline-none select-none data-[inset=true]:ps-8 data-disabled:cursor-not-allowed pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:outline-solid forced-colors:data-popup-open:-outline-offset-2 forced-colors:data-popup-open:outline-[Highlight] [&_[data-slot=menu-item-description]]:block [&_[data-slot=menu-item-description]]:text-xs/4.5 [&_[data-slot=menu-item-description]]:font-normal [&_[data-slot=menu-item-description]]:text-muted-foreground group/menu-item text-popover-foreground data-[highlighted]:bg-muted data-[popup-open]:bg-muted",
        "data-[variant=destructive]:text-destructive",
        "data-[variant=destructive]:data-[highlighted]:bg-destructive/10 data-[disabled]:text-muted-foreground",
        "data-[disabled]:bg-transparent",

        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-(--menu-gap) wrap-anywhere [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 *:data-[slot=menu-item-text]:min-w-0 *:data-[slot=menu-item-text]:flex-1">
        {children}
      </span>
      <span
        className="pointer-events-none ms-auto flex flex-[0_0_var(--menu-indicator)] items-center justify-center [&_svg:not([class*='size-'])]:size-3 group-data-[checked]/menu-item:text-accent-foreground group-data-[disabled]/menu-item:text-muted-foreground"
        aria-hidden="true"
      >
        <ChevronRightIcon className="size-4 rtl:rotate-180" />
      </span>
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -4,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-sub-content"
      className={cn("w-max", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "box-border flex w-full min-w-0 min-h-8 cursor-default items-center gap-(--menu-gap) rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-start text-sm/5 font-normal outline-none select-none data-[inset=true]:ps-8 data-disabled:cursor-not-allowed pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:outline-solid forced-colors:data-popup-open:-outline-offset-2 forced-colors:data-popup-open:outline-[Highlight] [&_[data-slot=menu-item-description]]:block [&_[data-slot=menu-item-description]]:text-xs/4.5 [&_[data-slot=menu-item-description]]:font-normal [&_[data-slot=menu-item-description]]:text-muted-foreground group/menu-item text-popover-foreground data-[highlighted]:bg-muted data-[popup-open]:bg-muted",
        "data-[variant=destructive]:text-destructive",
        "data-[variant=destructive]:data-[highlighted]:bg-destructive/10 data-[disabled]:text-muted-foreground",
        "data-[disabled]:bg-transparent",

        className
      )}
      checked={checked}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-(--menu-gap) wrap-anywhere [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 *:data-[slot=menu-item-text]:min-w-0 *:data-[slot=menu-item-text]:flex-1">
        {children}
      </span>
      <span
        className="pointer-events-none ms-auto flex flex-[0_0_var(--menu-indicator)] items-center justify-center [&_svg:not([class*='size-'])]:size-3 group-data-[checked]/menu-item:text-accent-foreground group-data-[disabled]/menu-item:text-muted-foreground"
        aria-hidden="true"
        data-bcn="dropdown-menu"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "box-border flex w-full min-w-0 min-h-8 cursor-default items-center gap-(--menu-gap) rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-start text-sm/5 font-normal outline-none select-none data-[inset=true]:ps-8 data-disabled:cursor-not-allowed pointer-coarse:min-h-11 forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-[Highlight] forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:outline-solid forced-colors:data-popup-open:-outline-offset-2 forced-colors:data-popup-open:outline-[Highlight] [&_[data-slot=menu-item-description]]:block [&_[data-slot=menu-item-description]]:text-xs/4.5 [&_[data-slot=menu-item-description]]:font-normal [&_[data-slot=menu-item-description]]:text-muted-foreground group/menu-item text-popover-foreground data-[highlighted]:bg-muted data-[popup-open]:bg-muted",
        "data-[variant=destructive]:text-destructive",
        "data-[variant=destructive]:data-[highlighted]:bg-destructive/10 data-[disabled]:text-muted-foreground",
        "data-[disabled]:bg-transparent",

        className
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-(--menu-gap) wrap-anywhere [&>svg]:pointer-events-none [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4 *:data-[slot=menu-item-text]:min-w-0 *:data-[slot=menu-item-text]:flex-1">
        {children}
      </span>
      <span
        className="pointer-events-none ms-auto flex flex-[0_0_var(--menu-indicator)] items-center justify-center [&_svg:not([class*='size-'])]:size-3 group-data-[checked]/menu-item:text-accent-foreground group-data-[disabled]/menu-item:text-muted-foreground"
        aria-hidden="true"
        data-bcn="dropdown-menu"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </span>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-separator"
      className={cn(
        "m-1 h-px bg-border dark:bg-[color-mix(in_oklab,var(--border)_60%,transparent)]",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-bcn="dropdown-menu"
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto shrink-0 text-xs/4.5 font-normal whitespace-nowrap text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
