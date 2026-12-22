/*! @license MIT | baseui-cn/toggle-group | https://baseui-cn.com */
"use client"

import type { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import type { VariantProps } from "class-variance-authority"
import * as React from "react"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { Toggle as ToggleComponent, type toggleVariants } from "@/components/ui/toggle"

export const ToggleGroupContext: React.Context<VariantProps<typeof toggleVariants>> =
  React.createContext<VariantProps<typeof toggleVariants>>({
    size: "default",
    variant: "default",
  })

export function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupPrimitive.Props & VariantProps<typeof toggleVariants>): React.ReactElement {
  return (
    <ToggleGroupPrimitive
      className={cn(
        "flex w-fit max-w-full gap-0.5 *:focus-visible:z-1",
        orientation === "vertical" && "flex-col",
        variant === "outline" && "gap-0",
        variant === "outline" &&
          (orientation === "vertical"
            ? "*:data-[slot=toggle]:not-first:rounded-t-none *:data-[slot=toggle]:not-first:border-t-0 *:data-[slot=toggle]:not-last:rounded-b-none"
            : "*:data-[slot=toggle]:not-first:rounded-s-none *:data-[slot=toggle]:not-first:border-s-0 *:data-[slot=toggle]:not-last:rounded-e-none"),
        className
      )}
      data-size={size}
      data-bcn="toggle-group"
      data-slot="toggle-group"
      data-variant={variant}
      orientation={orientation}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ size, variant }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

export function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>): React.ReactElement {
  const context = React.useContext(ToggleGroupContext)

  const resolvedVariant = context.variant || variant
  const resolvedSize = context.size || size

  return (
    <ToggleComponent
      data-bcn="toggle-group"
      className={className}
      data-size={resolvedSize}
      data-variant={resolvedVariant}
      size={resolvedSize}
      variant={resolvedVariant}
      {...props}
    >
      {children}
    </ToggleComponent>
  )
}

export function ToggleGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string
} & React.ComponentProps<typeof Separator>): React.ReactElement {
  return (
    <Separator
      data-bcn="toggle-group"
      className={cn("bg-input", className)}
      orientation={orientation}
      {...props}
    />
  )
}

export { ToggleGroupPrimitive }
