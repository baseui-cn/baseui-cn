/*! @license MIT | baseui-cn/suggestion | https://baseui-cn.com */
"use client"

import type * as React from "react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

export function Suggestions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex w-full gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] data-[wrap]:flex-wrap [&::-webkit-scrollbar]:hidden",
        className
      )}
      data-bcn="suggestion"
      data-slot="suggestions"
      role="group"
      {...props}
    />
  )
}

export interface SuggestionProps extends Omit<ButtonProps, "onSelect"> {
  /** Text passed to `onSelect`. Defaults to the button's text content when it is a string. */
  suggestion?: string
  onSelect?: (suggestion: string) => void
}

export function Suggestion({
  className,
  suggestion,
  onSelect,
  onClick,
  children,
  size = "sm",
  variant = "outline",
  ...props
}: SuggestionProps) {
  return (
    <Button
      className={cn("rounded-full font-normal", className)}
      data-bcn="suggestion"
      data-slot="suggestion"
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        const text = suggestion ?? (typeof children === "string" ? children : "")
        onSelect?.(text)
      }}
      size={size}
      variant={variant}
      {...props}
    >
      {children ?? suggestion}
    </Button>
  )
}
