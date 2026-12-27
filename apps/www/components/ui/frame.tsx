/*! @license MIT | baseui-cn/frame | https://baseui-cn.com */
import type * as React from "react"
import { cn } from "@/lib/utils"

export function Frame({ className, ...props }: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative box-border flex flex-col bg-muted p-1 text-foreground rounded-[max(0px,calc(var(--radius)+6px))] [&>[data-slot=frame-panel]+[data-slot=frame-panel]]:mt-1",

        className
      )}
      data-bcn="frame"
      data-slot="frame"
      {...props}
    />
  )
}

export function FramePanel({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative box-border rounded-[max(0px,calc(var(--radius)+2px))] border border-border bg-card p-4 text-foreground shadow-[0_1px_2px_rgb(17_24_39/0.04)] dark:shadow-none",
        className
      )}
      data-bcn="frame"
      data-slot="frame-panel"
      {...props}
    />
  )
}

export function FrameHeader({
  className,
  ...props
}: React.ComponentProps<"header">): React.ReactElement {
  return (
    <header
      className={cn("flex flex-col px-5 py-4", className)}
      data-bcn="frame"
      data-slot="frame-panel-header"
      {...props}
    />
  )
}

export function FrameTitle({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("text-sm/5 font-semibold", className)}
      data-bcn="frame"
      data-slot="frame-panel-title"
      {...props}
    />
  )
}

export function FrameDescription({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("text-sm/5 text-muted-foreground", className)}
      data-bcn="frame"
      data-slot="frame-panel-description"
      {...props}
    />
  )
}

export function FrameFooter({
  className,
  ...props
}: React.ComponentProps<"footer">): React.ReactElement {
  return (
    <footer
      className={cn("px-5 py-4", className)}
      data-bcn="frame"
      data-slot="frame-panel-footer"
      {...props}
    />
  )
}
