/*! @license MIT | baseui-cn/button | https://baseui-cn.com */
"use client"

import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

// Sizes follow the Tailwind scale; svg icons without a size-* class take the size's icon slot.
export const buttonVariants = cva(
  [
    "relative box-border inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent font-medium whitespace-nowrap",
    "transition-[background-color,border-color,color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight]",
    "pointer-coarse:min-h-11 pointer-coarse:min-w-11",
    "disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground",
    "data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground",
    "aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:bg-muted aria-disabled:text-muted-foreground",
    "data-[loading]:text-transparent data-[loading]:transition-[background-color,border-color] data-[loading]:select-none",
  ],
  {
    defaultVariants: { size: "default", variant: "default" },
    variants: {
      size: {
        default:
          "h-9 gap-1.5 px-[calc(--spacing(3)-1px)] text-sm/5 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=button-loading-indicator]]:size-4",
        md: "h-9 gap-1.5 px-[calc(--spacing(3)-1px)] text-sm/5 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=button-loading-indicator]]:size-4",
        xs: "h-7 gap-1 px-[calc(--spacing(2)-1px)] text-xs/4 [&_svg:not([class*='size-'])]:size-3 [&_[data-slot=button-loading-indicator]]:size-3",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] text-[0.8125rem]/4.5 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=button-loading-indicator]]:size-4",
        lg: "h-10 gap-2 px-[calc(--spacing(3.5)-1px)] text-sm/5 [&_svg:not([class*='size-'])]:size-5 [&_[data-slot=button-loading-indicator]]:size-5",
        xl: "h-11 gap-2 px-[calc(--spacing(4)-1px)] text-base/6 [&_svg:not([class*='size-'])]:size-5 [&_[data-slot=button-loading-indicator]]:size-5",
        icon: "size-9 gap-1.5 p-0 text-sm/5 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=button-loading-indicator]]:size-4",
        "icon-xs":
          "size-7 gap-1 p-0 text-xs/4 [&_svg:not([class*='size-'])]:size-3 [&_[data-slot=button-loading-indicator]]:size-3",
        "icon-sm":
          "size-8 gap-1.5 p-0 text-[0.8125rem]/4.5 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=button-loading-indicator]]:size-4",
        "icon-lg":
          "size-10 gap-2 p-0 text-sm/5 [&_svg:not([class*='size-'])]:size-5 [&_[data-slot=button-loading-indicator]]:size-5",
        "icon-xl":
          "size-11 gap-2 p-0 text-base/6 [&_svg:not([class*='size-'])]:size-5 [&_[data-slot=button-loading-indicator]]:size-5",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground [@media(hover:hover)]:enabled:hover:bg-primary/90 enabled:active:bg-primary/95",
        destructive:
          "bg-destructive text-destructive-foreground [@media(hover:hover)]:enabled:hover:bg-destructive/90 enabled:active:bg-destructive/95",
        "destructive-outline":
          "border-destructive bg-background text-destructive [@media(hover:hover)]:enabled:hover:bg-destructive/10 enabled:active:bg-destructive/15",
        ghost:
          "bg-transparent text-foreground [@media(hover:hover)]:enabled:hover:bg-muted enabled:active:bg-secondary",
        link: "bg-transparent text-foreground underline-offset-4 [@media(hover:hover)]:enabled:hover:underline enabled:active:underline",
        outline:
          "border-input bg-background text-foreground [@media(hover:hover)]:enabled:hover:bg-muted enabled:active:bg-secondary",
        secondary:
          "bg-secondary text-secondary-foreground [@media(hover:hover)]:enabled:hover:bg-muted enabled:active:bg-secondary/80",
        success:
          "bg-success text-success-foreground [@media(hover:hover)]:enabled:hover:bg-success/90 enabled:active:bg-success/95",
        "success-outline":
          "border-success bg-background text-success [@media(hover:hover)]:enabled:hover:bg-success/10 enabled:active:bg-success/15",
        warning:
          "bg-warning text-warning-foreground [@media(hover:hover)]:enabled:hover:bg-warning/90 enabled:active:bg-warning/95",
        "warning-outline":
          "border-warning bg-background text-warning [@media(hover:hover)]:enabled:hover:bg-warning/10 enabled:active:bg-warning/15",
        info:
          "bg-info text-info-foreground [@media(hover:hover)]:enabled:hover:bg-info/90 enabled:active:bg-info/95",
        "info-outline":
          "border-info bg-background text-info [@media(hover:hover)]:enabled:hover:bg-info/10 enabled:active:bg-info/15",
      },
    },
  }
)

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  loading?: boolean
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  onClick,
  ...props
}: ButtonProps): React.ReactElement {
  // A loading button stays focusable (aria-disabled), so keyboard and screen reader
  // users keep their place while the action runs. Only `disabled` removes it from tab order.
  const isDisabled: boolean = Boolean(disabledProp)
  const isInert: boolean = Boolean(loading || disabledProp)
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] = render
    ? undefined
    : "button"

  const defaultProps = {
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="loading-spinner pointer-events-none absolute text-muted-foreground"
            data-bcn="button"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "aria-busy": loading || undefined,
    "aria-disabled": (loading && !isDisabled) || undefined,
    "data-loading": loading ? "" : undefined,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isInert) {
        event.preventDefault()
        return
      }
      onClick?.(event)
    },
    "data-bcn": "button",
    "data-slot": "button",
    "data-size": size ?? "default",
    disabled: isDisabled,
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  })
}
