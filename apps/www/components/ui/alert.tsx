/*! @license MIT | baseui-cn/alert | https://baseui-cn.com */
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"

const alertVariants = cva(
  "relative grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 rounded-lg border border-(--alert-status) bg-card p-4 text-sm/5 text-card-foreground [--alert-status:var(--border)] forced-colors:border-[CanvasText] has-[>svg]:grid-cols-[--spacing(4)_minmax(0,1fr)_auto] [&>svg]:col-start-1 [&>svg]:row-[1/3] [&>svg:not([class*='size-'])]:h-5 [&>svg:not([class*='size-'])]:w-4 [&>svg:not([class*='text-'])]:text-muted-foreground",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "",
        destructive:
          "[--alert-status:var(--destructive)] border-[color-mix(in_srgb,var(--alert-status)_35%,var(--border))] [&>svg:not([class*='text-'])]:text-(--alert-status)",
        info: "[--alert-status:var(--info)] border-[color-mix(in_srgb,var(--alert-status)_35%,var(--border))] [&>svg:not([class*='text-'])]:text-(--alert-status)",
        success:
          "[--alert-status:var(--success)] border-[color-mix(in_srgb,var(--alert-status)_35%,var(--border))] [&>svg:not([class*='text-'])]:text-(--alert-status)",
        warning:
          "[--alert-status:var(--warning)] border-[color-mix(in_srgb,var(--alert-status)_35%,var(--border))] [&>svg:not([class*='text-'])]:text-(--alert-status)",
      },
    },
  }
)

export function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>): React.ReactElement {
  return (
    <div
      className={cn(alertVariants({ variant }), className)}
      data-bcn="alert"
      data-slot="alert"
      role="alert"
      {...props}
    />
  )
}

export function AlertTitle({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "col-start-1 min-w-0 font-semibold wrap-anywhere [[data-slot=alert]:has(>svg)>&]:col-start-2",
        className
      )}
      data-bcn="alert"
      data-slot="alert-title"
      {...props}
    />
  )
}

export function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "col-start-1 flex min-w-0 flex-col gap-2 wrap-anywhere text-muted-foreground [[data-slot=alert]:has(>svg)>&]:col-start-2",
        className
      )}
      data-bcn="alert"
      data-slot="alert-description"
      {...props}
    />
  )
}

export function AlertAction({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "col-start-[-2] row-[1/3] flex flex-wrap gap-2 self-center max-sm:col-[1/-1] max-sm:row-auto max-sm:mt-2 max-sm:[[data-slot=alert]:has(>svg)>&]:col-[2/-1]",
        className
      )}
      data-bcn="alert"
      data-slot="alert-action"
      {...props}
    />
  )
}
