"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import type React from "react"
import { cn } from "@/lib/utils"

export function Switch({ className, ...props }: SwitchPrimitive.Root.Props): React.ReactElement {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "relative box-border inline-flex shrink-0 cursor-pointer items-center justify-start transition-[background-color,border-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-[readonly]:cursor-default data-[disabled]:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] forced-colors:data-[checked]:bg-[Highlight] forced-colors:data-[checked]:text-[HighlightText] forced-colors:data-[checked]:forced-color-adjust-none forced-colors:data-[indeterminate]:bg-[Highlight] forced-colors:data-[indeterminate]:text-[HighlightText] forced-colors:data-[indeterminate]:forced-color-adjust-none h-5 w-9 rounded-full p-0.5 data-[invalid]:shadow-[inset_0_0_0_1px_var(--destructive)] aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-[disabled]:shadow-[inset_0_0_0_1px_var(--border)]",
        "group/switch bg-input data-[checked]:bg-accent-foreground data-[disabled]:bg-muted data-[disabled]:data-[checked]:bg-muted-foreground focus-visible:outline-ring",
        className
      )}
      data-slot="switch"
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none size-4 rounded-full group-data-[checked]/switch:ms-4 bg-background group-data-[checked]/switch:bg-background group-data-[disabled]/switch:bg-muted-foreground group-data-[disabled]/switch:group-data-[checked]/switch:bg-muted"
        )}
        data-slot="switch-thumb"
      />
    </SwitchPrimitive.Root>
  )
}

export { SwitchPrimitive }
