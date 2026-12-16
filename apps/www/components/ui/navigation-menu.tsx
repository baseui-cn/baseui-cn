/*! @license MIT | baseui-cn/navigation-menu | https://baseui-cn.com */
"use client"

import { cn } from "@/lib/utils"

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { cva } from "class-variance-authority"
import { ChevronDownIcon } from "lucide-react"

function NavigationMenu({
  align = "start",
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Root.Props & Pick<NavigationMenuPrimitive.Positioner.Props, "align">) {
  return (
    <NavigationMenuPrimitive.Root
      data-bcn="navigation-menu"
      data-slot="navigation-menu"
      className={cn(
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuPrimitive.Root>
  )
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-bcn="navigation-menu"
      data-slot="navigation-menu-list"
      className={cn(
        "gap-1 group flex flex-1 flex-wrap list-none items-center justify-center",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-bcn="navigation-menu"
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  )
}

const navigationMenuTriggerStyle = cva(
  "box-border rounded-lg text-sm/5 font-medium transition-[color,background-color] duration-100 motion-reduce:transition-none min-h-9 gap-1.5 border-0 px-3 py-2 disabled:cursor-not-allowed data-[disabled]:cursor-not-allowed data-[disabled]:text-muted-foreground focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:min-h-11 pointer-coarse:min-w-11 group/navigation-menu-trigger inline-flex w-max items-center justify-center bg-transparent text-foreground disabled:text-muted-foreground data-disabled:text-muted-foreground [@media(hover:hover)]:not-data-disabled:hover:bg-muted disabled:pointer-events-none data-disabled:pointer-events-none data-popup-open:bg-muted data-open:bg-muted"
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: NavigationMenuPrimitive.Trigger.Props) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-bcn="navigation-menu"
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        className="transition-transform duration-160 motion-reduce:transition-none ms-1 size-3 group-data-popup-open/navigation-menu-trigger:rotate-180 group-data-open/navigation-menu-trigger:rotate-180"
        aria-hidden="true"
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({ className, ...props }: NavigationMenuPrimitive.Content.Props) {
  return (
    <NavigationMenuPrimitive.Content
      data-bcn="navigation-menu"
      data-slot="navigation-menu-content"
      className={cn(
        "box-border max-w-(--available-width) transition-[opacity,translate] duration-160 motion-reduce:transition-none *:max-w-full data-ending-style:data-activation-direction=left:translate-x-[50%] data-ending-style:data-activation-direction=right:translate-x-[-50%] data-starting-style:data-activation-direction=left:translate-x-[-50%] data-starting-style:data-activation-direction=right:translate-x-[50%] h-full w-auto p-1 data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  return (
    <NavigationMenuPrimitive.Portal data-bcn="navigation-menu">
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          "transition-[top,left,right,bottom] duration-160 motion-reduce:transition-none isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) data-instant:transition-none data-[side=bottom]:before:top-[-10px] data-[side=bottom]:before:right-0 data-[side=bottom]:before:left-0",
          className
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup className="box-border max-h-(--available-height) max-w-(--available-width) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] outline-none transition-[opacity,width,height] duration-160 data-[ending-style]:duration-100 motion-reduce:transition-none dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) border border-border bg-popover text-popover-foreground data-ending-style:opacity-0 data-starting-style:opacity-0">
          <NavigationMenuPrimitive.Viewport className="relative size-full overflow-hidden" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

function NavigationMenuLink({ className, ...props }: NavigationMenuPrimitive.Link.Props) {
  return (
    <NavigationMenuPrimitive.Link
      data-bcn="navigation-menu"
      data-slot="navigation-menu-link"
      className={cn(
        "box-border min-h-8 rounded-[max(0px,calc(var(--radius)-2px))] px-2 py-1.5 text-sm/5 font-normal wrap-anywhere transition-[color,background-color] duration-100 motion-reduce:transition-none data-[active]:font-medium [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:shrink-0 focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:min-h-11 pointer-coarse:min-w-11 forced-colors:data-[active]:outline-1 forced-colors:data-[active]:-outline-offset-1 forced-colors:data-[active]:outline-[CanvasText] flex items-center gap-2 text-foreground [@media(hover:hover)]:hover:bg-muted data-active:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof NavigationMenuPrimitive.Icon>) {
  return (
    <NavigationMenuPrimitive.Icon
      data-bcn="navigation-menu"
      data-slot="navigation-menu-indicator"
      className={cn("top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", className)}
      {...props}
    >
      <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border" />
    </NavigationMenuPrimitive.Icon>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
}
