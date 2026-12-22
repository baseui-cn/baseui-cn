/*! @license MIT | baseui-cn/checkbox-group | https://baseui-cn.com */
"use client"

import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import type React from "react"
import { cn } from "@/lib/utils"

export function CheckboxGroup({
  className,
  ...props
}: CheckboxGroupPrimitive.Props): React.ReactElement {
  return (
    <CheckboxGroupPrimitive
      className={cn("flex min-w-0 flex-col items-start gap-2", className)}
      data-bcn="checkbox-group"
      data-slot="checkbox-group"
      {...props}
    />
  )
}

export { CheckboxGroupPrimitive }
