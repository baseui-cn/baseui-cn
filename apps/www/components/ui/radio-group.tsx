/*! @license MIT | baseui-cn/radio-group | https://baseui-cn.com */
"use client"

import { cn } from "@/lib/utils"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-bcn="radio-group"
      data-slot="radio-group"
      className={cn("flex w-full min-w-0 flex-col items-start gap-2", className)}
      {...props}
    />
  )
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-bcn="radio-group"
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer rounded-full",
        "relative box-border inline-flex size-4 shrink-0 cursor-pointer items-center justify-center p-0 transition-[background-color,border-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-[readonly]:cursor-default data-[disabled]:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[checked]:bg-[Highlight] forced-colors:data-[checked]:text-[HighlightText] forced-colors:data-[checked]:forced-color-adjust-none forced-colors:data-[indeterminate]:bg-[Highlight] forced-colors:data-[indeterminate]:text-[HighlightText] forced-colors:data-[indeterminate]:forced-color-adjust-none",
        "[@media(hover:hover)]:not-data-[disabled]:not-data-[checked]:not-data-[readonly]:hover:bg-muted border border-input",
        "bg-background text-foreground focus-visible:outline-ring aria-invalid:data-[checked]:border-destructive",
        "aria-invalid:data-[indeterminate]:border-destructive data-[disabled]:aria-invalid:border-border",
        "data-[disabled]:aria-invalid:data-[checked]:border-border data-[disabled]:aria-invalid:data-[indeterminate]:border-border",
        "data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground aria-invalid:border-destructive",
        "data-[invalid]:border-destructive data-[checked]:border-accent-foreground data-[checked]:text-accent-foreground",
        "data-[checked]:data-[disabled]:border-border data-[checked]:data-[disabled]:text-muted-foreground",
        "data-[checked]:data-[invalid]:border-destructive data-[disabled]:data-[invalid]:border-border",

        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-bcn="radio-group"
        data-slot="radio-group-indicator"
        className="pointer-events-none flex size-full items-center justify-center"
      >
        <span className="block size-3 rounded-full bg-current" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
