/*! @license MIT | baseui-cn/progress | https://baseui-cn.com */
"use client"

import { cn } from "@/lib/utils"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

function Progress({ className, children, value, ...props }: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      value={value}
      data-bcn="progress"
      data-slot="progress"
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1 w-full items-center overflow-hidden rounded-full bg-primary/20 forced-colors:border forced-colors:border-[CanvasText]",
        className
      )}
      data-bcn="progress"
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({ className, ...props }: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-bcn="progress"
      data-slot="progress-indicator"
      className={cn(
        "h-full bg-primary transition-[width] duration-160 ease-out motion-reduce:transition-none data-[indeterminate]:w-2/5 data-[indeterminate]:animate-[feedback-progress_1.4s_ease-in-out_infinite] motion-reduce:data-[indeterminate]:animate-none forced-colors:bg-[Highlight]",
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm/5 font-medium", className)}
      data-bcn="progress"
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn("ms-auto text-sm/5 text-muted-foreground tabular-nums", className)}
      data-bcn="progress"
      data-slot="progress-value"
      {...props}
    />
  )
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue }
