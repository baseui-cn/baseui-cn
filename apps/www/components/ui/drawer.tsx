"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "@/lib/utils"
import "@/styles/modal.styles.css"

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
      data-slot="drawer-backdrop"
      className={cn("modal-scrim-layout drawer-scrim-layout", className)}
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
      <DrawerPrimitive.Viewport data-slot="drawer-viewport" className="drawer-viewport-layout">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          data-side={side}
          className={cn(
            "modal-surface-layout drawer-popup-layout border border-border bg-popover text-popover-foreground",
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
              data-slot="drawer-handle"
              className="drawer-handle-layout bg-muted"
            />
          )}
          {children}
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div data-slot="drawer-header" className={cn("drawer-header-layout", className)} {...props} />
)
DrawerHeader.displayName = "DrawerHeader"

const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div data-slot="drawer-footer" className={cn("drawer-footer-layout", className)} {...props} />
)
DrawerFooter.displayName = "DrawerFooter"

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("modal-title-layout", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: DrawerPrimitive.Description.Props) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("modal-description-layout text-muted-foreground", className)}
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
