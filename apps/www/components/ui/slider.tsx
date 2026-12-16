/*! @license MIT | baseui-cn/slider | https://baseui-cn.com */
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderPrimitive.Root.Props) {
  const _values = React.useMemo(() => {
    const currentValue = value ?? defaultValue ?? min
    return Array.isArray(currentValue) ? currentValue : [currentValue]
  }, [value, defaultValue, min])

  return (
    <SliderPrimitive.Root
      className={cn(
        "group/slider w-full min-w-0 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto",
        className
      )}
      data-bcn="slider"
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control
        data-bcn="slider"
        data-slot="slider-control"
        className="relative flex h-6 w-full touch-none items-center select-none pointer-coarse:h-11 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-35 data-[orientation=vertical]:w-6 data-[orientation=vertical]:flex-col pointer-coarse:data-[orientation=vertical]:w-11"
      >
        <SliderPrimitive.Track
          data-bcn="slider"
          data-slot="slider-track"
          className="relative h-1 w-full rounded-full bg-input group-data-[invalid]/slider:bg-destructive group-data-[disabled]/slider:bg-border data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1 data-[orientation=vertical]:grow"
        >
          <SliderPrimitive.Indicator
            data-bcn="slider"
            data-slot="slider-range"
            className="h-full rounded-[inherit] bg-primary group-data-[disabled]/slider:bg-muted-foreground data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-full forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-bcn="slider"
            data-slot="slider-thumb"
            key={index}
            index={index}
            getAriaLabel={
              props["aria-label"]
                ? () => `${props["aria-label"]}${_values.length > 1 ? ` ${index + 1}` : ""}`
                : undefined
            }
            className="box-border size-4 cursor-grab rounded-full border border-[color-mix(in_oklab,var(--input)_60%,var(--foreground))] bg-card has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring forced-colors:has-[input:focus-visible]:outline-[Highlight] data-[dragging]:cursor-grabbing data-[dragging]:bg-secondary data-[invalid]:border-destructive data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-muted [@media(hover:hover)]:[&:not([data-disabled],[data-dragging]):hover]:bg-muted [&_input]:outline-none"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
