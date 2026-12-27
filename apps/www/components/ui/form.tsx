/*! @license MIT | baseui-cn/form | https://baseui-cn.com */
"use client"

import { Form as FormPrimitive } from "@base-ui/react/form"
import type React from "react"
import { cn } from "@/lib/utils"

export function Form<TValues extends object = object>({
  className,
  ...props
}: FormPrimitive.Props<TValues>): React.ReactElement {
  return (
    <FormPrimitive
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 [&>[data-slot=fieldset]+[data-slot=fieldset]]:mt-2",
        className
      )}
      data-bcn="form"
      data-slot="form"
      {...props}
    />
  )
}

export { FormPrimitive }
