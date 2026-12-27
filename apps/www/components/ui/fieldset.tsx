/*! @license MIT | baseui-cn/fieldset | https://baseui-cn.com */
"use client"

import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"
import type React from "react"
import { cn } from "@/lib/utils"

import { cva, type VariantProps } from "class-variance-authority"

const fieldsetLegendVariants = cva(
  "flex w-full items-center gap-2 py-1.5 text-base/6 font-semibold text-foreground [:is([data-slot=field],[data-slot=fieldset])[data-disabled]_&]:text-muted-foreground",
  {
    variants: {
      variant: {
        border: "border-b border-border",
        default: "",
      },
      size: {
        sm: "py-1 text-sm/5",
        md: "",
        lg: "py-2.5 text-lg/6.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

export function Fieldset({
  className,
  ...props
}: FieldsetPrimitive.Root.Props): React.ReactElement {
  return (
    <FieldsetPrimitive.Root
      className={cn("m-0 flex w-full min-w-0 flex-col gap-4 border-0 p-0", className)}
      data-bcn="fieldset"
      data-slot="fieldset"
      {...props}
    />
  )
}
export function FieldsetLegend({
  className,
  variant = "default",
  size = "md",
  ...props
}: FieldsetPrimitive.Legend.Props &
  VariantProps<typeof fieldsetLegendVariants>): React.ReactElement {
  return (
    <FieldsetPrimitive.Legend
      className={cn(fieldsetLegendVariants({ variant, size }), className)}
      data-bcn="fieldset"
      data-slot="fieldset-legend"
      {...props}
    />
  )
}
