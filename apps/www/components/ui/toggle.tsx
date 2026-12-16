/*! @license MIT | baseui-cn/toggle | https://baseui-cn.com */
"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import type React from "react"
import { cn } from "@/lib/utils"

export const toggleVariants = cva(
  [
    "relative box-border inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent font-medium whitespace-nowrap text-foreground select-none",
    "transition-[background-color,border-color,color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11 pointer-coarse:min-w-11",
    "disabled:cursor-not-allowed data-[disabled]:cursor-not-allowed aria-disabled:cursor-not-allowed",
    "forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[pressed]:bg-[Highlight] forced-colors:data-[pressed]:text-[HighlightText] forced-colors:data-[pressed]:forced-color-adjust-none",
    "data-[pressed]:bg-accent",
    "data-[pressed]:text-accent-foreground data-[pressed]:shadow-[inset_0_-2px_0_currentColor]",
    "data-[pressed]:focus-visible:shadow-[inset_0_-2px_0_currentColor] disabled:border-border disabled:bg-muted",
    "disabled:text-muted-foreground data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground",
    "data-[pressed]:data-[disabled]:border-border data-[pressed]:data-[disabled]:bg-muted data-[pressed]:data-[disabled]:text-muted-foreground",
    "aria-invalid:border-destructive data-[invalid]:border-destructive focus-visible:outline-ring",
  ],
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 min-w-9 gap-1.5 px-[calc(--spacing(3)-1px)] text-sm/5",
        lg: "h-10 min-w-10 gap-2 px-[calc(--spacing(3.5)-1px)] text-sm/5 [&_svg:not([class*='size-'])]:size-5",
        sm: "h-8 min-w-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] text-[0.8125rem]/4.5",
      },
      variant: {
        default: "bg-transparent [@media(hover:hover)]:enabled:not-data-[pressed]:hover:bg-muted",
        outline:
          "border-input bg-background [@media(hover:hover)]:enabled:not-data-[pressed]:hover:bg-muted",
      },
    },
  }
)

export function Toggle({
  className,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>): React.ReactElement {
  return (
    <TogglePrimitive
      className={cn(toggleVariants({ className, size, variant }))}
      data-bcn="toggle"
      data-slot="toggle"
      {...props}
    />
  )
}

export { TogglePrimitive }
