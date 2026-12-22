/*! @license MIT | baseui-cn/tooltip | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "@/lib/utils"

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-bcn="tooltip"
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  )
}

// The installed primitive owns interaction timing. This context only wires the
// mounted informational content to its trigger's accessible description.
const TooltipDescriptionContext = React.createContext<{
  id: string
  contentId: string | undefined
  setContentId: React.Dispatch<React.SetStateAction<string | undefined>>
} | null>(null)

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  const id = React.useId()
  const [contentId, setContentId] = React.useState<string>()
  const description = React.useMemo(() => ({ id, contentId, setContentId }), [id, contentId])
  return (
    <TooltipDescriptionContext.Provider value={description}>
      <TooltipPrimitive.Root data-bcn="tooltip" data-slot="tooltip" {...props} />
    </TooltipDescriptionContext.Provider>
  )
}

function TooltipTrigger({
  className,
  "aria-describedby": describedBy,
  ...props
}: TooltipPrimitive.Trigger.Props) {
  const description = React.useContext(TooltipDescriptionContext)
  return (
    <TooltipPrimitive.Trigger
      data-bcn="tooltip"
      data-slot="tooltip-trigger"
      className={cn(
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:inline-flex pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:items-center pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-h-11 pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-w-11",
        className
      )}
      aria-describedby={
        [describedBy, description?.contentId].filter(Boolean).join(" ") || undefined
      }
      {...props}
    />
  )
}

function TooltipDescriptionRegistration({ id }: { id: string }) {
  const setContentId = React.useContext(TooltipDescriptionContext)?.setContentId
  React.useLayoutEffect(() => {
    setContentId?.(id)
    return () => setContentId?.(undefined)
  }, [id, setContentId])
  return null
}

function TooltipContent({
  className,
  id: idProp,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  positionerProps,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    positionerProps?: Omit<TooltipPrimitive.Positioner.Props, "children">
  }) {
  const description = React.useContext(TooltipDescriptionContext)
  const fallbackId = React.useId()
  const id = idProp ?? description?.id ?? fallbackId
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
        {...positionerProps}
      >
        <TooltipPrimitive.Popup
          data-bcn="tooltip"
          data-slot="tooltip-content"
          id={id}
          role="tooltip"
          className={cn(
            "relative box-border max-h-(--available-height) dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] wrap-anywhere origin-(--transform-origin) outline-none duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] data-[instant=group]:transition-none data-[instant=trigger-change]:transition-none motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none inline-flex w-max max-w-[min(--spacing(64),var(--available-width))] items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs/4.5 shadow-none scale-none transition-opacity data-starting-style:scale-none data-ending-style:scale-none data-instant:transition-none border-0 bg-foreground text-background",
            className
          )}
          {...props}
        >
          <TooltipDescriptionRegistration id={id} />
          {children}
          <TooltipPrimitive.Arrow className="pointer-events-none size-2 rotate-45 bg-inherit data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
