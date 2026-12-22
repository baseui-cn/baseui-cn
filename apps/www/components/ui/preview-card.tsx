/*! @license MIT | baseui-cn/preview-card | https://baseui-cn.com */
"use client"

import { cn } from "@/lib/utils"

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card"

function PreviewCard({ ...props }: PreviewCardPrimitive.Root.Props) {
  return <PreviewCardPrimitive.Root data-bcn="preview-card" data-slot="hover-card" {...props} />
}

function PreviewCardTrigger({ className, ...props }: PreviewCardPrimitive.Trigger.Props) {
  return (
    <PreviewCardPrimitive.Trigger
      data-bcn="preview-card"
      data-slot="hover-card-trigger"
      className={cn(
        "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:inline-flex pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:items-center pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-h-11 pointer-coarse:[&:not(.rdp-input-trigger,.tp-input-trigger)]:min-w-11",
        className
      )}
      {...props}
    />
  )
}

function PreviewCardContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 4,
  positionerProps,
  ...props
}: PreviewCardPrimitive.Popup.Props &
  Pick<PreviewCardPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    positionerProps?: Omit<PreviewCardPrimitive.Positioner.Props, "children">
  }) {
  return (
    <PreviewCardPrimitive.Portal data-bcn="preview-card" data-slot="hover-card-portal">
      <PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
        {...positionerProps}
      >
        <PreviewCardPrimitive.Popup
          data-bcn="preview-card"
          data-slot="hover-card-content"
          className={cn(
            "relative box-border max-w-(--available-width) max-h-(--available-height) rounded-[max(0px,calc(var(--radius)+4px))] shadow-[0_4px_12px_rgb(17_24_39/0.08),0_1px_3px_rgb(17_24_39/0.06)] dark:shadow-[0_6px_18px_rgb(0_0_0/0.2)] text-sm/5 wrap-anywhere origin-(--transform-origin) outline-none transition-[opacity,scale] duration-160 ease-[cubic-bezier(0.16,1,0.3,1)] data-starting-style:scale-98 data-starting-style:opacity-0 data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-100 data-ending-style:ease-[cubic-bezier(0.4,0,1,1)] data-[instant=group]:transition-none data-[instant=trigger-change]:transition-none motion-reduce:transition-none motion-reduce:scale-none motion-reduce:data-starting-style:scale-none motion-reduce:data-ending-style:scale-none flex w-80 flex-col gap-3 overflow-y-auto overscroll-contain p-4 data-[instant=focus]:transition-none border border-border bg-popover text-popover-foreground",
            className
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  )
}

export { PreviewCard, PreviewCardTrigger, PreviewCardContent }
