/*! @license MIT | baseui-cn/drawer | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "@/lib/utils"
type DrawerSide = "top" | "bottom" | "left" | "right"
type DrawerSwipeDirection = NonNullable<DrawerPrimitive.Root.Props["swipeDirection"]>

const swipeDirectionBySide: Record<DrawerSide, DrawerSwipeDirection> = {
  top: "up",
  bottom: "down",
  left: "left",
  right: "right",
}

const sideBySwipeDirection: Record<DrawerSwipeDirection, DrawerSide> = {
  up: "top",
  down: "bottom",
  left: "left",
  right: "right",
}

interface DrawerSideContextValue {
  side: DrawerSide
  setContentSide: (side: DrawerSide | undefined) => void
}

const DrawerSideContext = React.createContext<DrawerSideContextValue | null>(null)

type DrawerProps = DrawerPrimitive.Root.Props & {
  /**
   * Edge the drawer slides in from. Sets the matching swipe-to-dismiss direction,
   * so `side` and `swipeDirection` never need to be kept in sync by hand.
   * Defaults to the `side` of `DrawerContent`, then `"right"`.
   */
  side?: DrawerSide
}

function Drawer({ side: sideProp, swipeDirection: swipeDirectionProp, ...props }: DrawerProps) {
  const [contentSide, setContentSide] = React.useState<DrawerSide | undefined>(undefined)
  const side: DrawerSide =
    sideProp ??
    contentSide ??
    (swipeDirectionProp ? sideBySwipeDirection[swipeDirectionProp] : "right")
  const swipeDirection = swipeDirectionProp ?? swipeDirectionBySide[side]
  const contextValue = React.useMemo(() => ({ side, setContentSide }), [side])

  return (
    <DrawerSideContext.Provider value={contextValue}>
      <DrawerPrimitive.Root swipeDirection={swipeDirection} {...props} />
    </DrawerSideContext.Provider>
  )
}

const DrawerTrigger = DrawerPrimitive.Trigger
const DrawerClose = DrawerPrimitive.Close
const DrawerPortal = DrawerPrimitive.Portal

function DrawerBackdrop({ className, ...props }: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      data-bcn="drawer"
      data-slot="drawer-backdrop"
      className={cn(
        "fixed inset-0 z-50 bg-black/32 supports-backdrop-filter:backdrop-blur-xs transition-opacity duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-160 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none dark:bg-black/60 opacity-[calc(1_-_var(--drawer-swipe-progress,0))] data-swiping:transition-none",
        className
      )}
      {...props}
    />
  )
}

type DrawerContentProps = DrawerPrimitive.Popup.Props & {
  /** Overrides the side set on `Drawer`. Prefer setting `side` on `Drawer`. */
  side?: DrawerSide
}

function DrawerContent({ className, children, side: sideProp, ...props }: DrawerContentProps) {
  const context = React.useContext(DrawerSideContext)
  const setContentSide = context?.setContentSide
  const side: DrawerSide = sideProp ?? context?.side ?? "right"

  React.useLayoutEffect(() => {
    if (!setContentSide) return
    setContentSide(sideProp)
    return () => setContentSide(undefined)
  }, [setContentSide, sideProp])

  return (
    <DrawerPortal>
      <DrawerBackdrop />
      <DrawerPrimitive.Viewport
        data-bcn="drawer"
        data-slot="drawer-viewport"
        className="fixed inset-0 z-50 h-dvh max-h-full"
      >
        <DrawerPrimitive.Popup
          data-bcn="drawer"
          data-slot="drawer-content"
          data-side={side}
          className={cn(
            "box-border min-h-0 min-w-0 rounded-[max(0px,calc(var(--radius)+6px))] text-sm/5 wrap-anywhere shadow-[0_12px_32px_rgb(0_0_0/0.12)] outline-none [--modal-gap-bottom:max(16px,env(safe-area-inset-bottom,0px))] [--modal-gap-left:max(16px,env(safe-area-inset-left,0px))] [--modal-gap-right:max(16px,env(safe-area-inset-right,0px))] [--modal-gap-top:max(16px,env(safe-area-inset-top,0px))] dark:shadow-[0_12px_32px_rgb(0_0_0/0.24)] absolute z-50 flex max-h-full flex-col overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] [transform:translate(var(--drawer-swipe-movement-x,0px),var(--drawer-swipe-movement-y,0px))] transition-transform duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] data-[side=right]:inset-[0_0_0_auto] data-[side=right]:h-full data-[side=right]:w-[min(24rem,calc(100%_-_16px))] data-[side=right]:rounded-r-none data-[side=right]:[--drawer-exit-x:100%] data-[side=left]:inset-[0_auto_0_0] data-[side=left]:h-full data-[side=left]:w-[min(24rem,calc(100%_-_16px))] data-[side=left]:rounded-l-none data-[side=left]:[--drawer-exit-x:-100%] data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[min(calc(100dvh_-_16px),calc(100%_-_16px))] data-[side=bottom]:rounded-b-none data-[side=bottom]:[--drawer-exit-y:100%] data-[side=bottom]:[transform:translateY(calc(var(--drawer-swipe-movement-y,0px)+var(--drawer-snap-point-offset,0px)))] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[min(calc(100dvh_-_16px),calc(100%_-_16px))] data-[side=top]:rounded-t-none data-[side=top]:[--drawer-exit-y:-100%] data-[side=top]:[transform:translateY(calc(var(--drawer-swipe-movement-y,0px)+var(--drawer-snap-point-offset,0px)))] data-starting-style:not-data-swiping:[transform:translate(var(--drawer-exit-x,0px),var(--drawer-exit-y,0px))] data-ending-style:not-data-swiping:[transform:translate(var(--drawer-exit-x,0px),var(--drawer-exit-y,0px))] data-ending-style:duration-[calc(160ms*var(--drawer-swipe-strength,1))] data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] data-swiping:transition-none motion-reduce:transition-none border border-border bg-popover text-popover-foreground",
            side === "right" && "border-r-0",
            side === "left" && "border-l-0",
            side === "bottom" && "border-b-0",
            side === "top" && "border-t-0",
            className
          )}
          {...props}
        >
          {(side === "bottom" || side === "top") && (
            <div
              aria-hidden="true"
              data-bcn="drawer"
              data-slot="drawer-handle"
              className="mx-auto mt-3 mb-0 h-1 w-10 shrink-0 rounded-full bg-muted"
            />
          )}
          {/* Lets a mouse click controls and select text instead of dragging the drawer. Touch
              swipes still work. `contents` keeps children as direct flex items of the popup. */}
          <DrawerPrimitive.Content
            data-bcn="drawer"
            data-slot="drawer-content-inner"
            className="contents"
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-bcn="drawer"
    data-slot="drawer-header"
    className={cn("flex flex-[0_0_auto] flex-col gap-1.5 p-6", className)}
    {...props}
  />
)
DrawerHeader.displayName = "DrawerHeader"

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    data-bcn="drawer"
    data-slot="drawer-footer"
    className={cn("mt-auto flex flex-[0_0_auto] flex-col gap-3 p-6", className)}
    {...props}
  />
)
DrawerFooter.displayName = "DrawerFooter"

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-bcn="drawer"
      data-slot="drawer-title"
      className={cn("text-lg/6 font-semibold", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-bcn="drawer"
      data-slot="drawer-description"
      className={cn("text-sm/5 text-muted-foreground", className)}
      {...props}
    />
  )
}

export type { DrawerProps, DrawerContentProps, DrawerSide }

export {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerPortal,
  DrawerBackdrop,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
