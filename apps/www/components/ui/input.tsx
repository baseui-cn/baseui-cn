/*! @license MIT | baseui-cn/input | https://baseui-cn.com */
"use client"

import { Input as InputPrimitive } from "@base-ui/react/input"
import type * as React from "react"
import { cn } from "@/lib/utils"

export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: "sm" | "default" | "md" | "lg" | number
  unstyled?: boolean
  nativeInput?: boolean
}

export function Input({
  className,
  size = "md",
  unstyled = false,
  nativeInput = false,
  ...props
}: InputProps): React.ReactElement {
  const inputClassName =
    "box-border w-full min-w-0 rounded-[inherit] border-0 bg-transparent px-[calc(var(--control-inset)-1px)] outline-none max-sm:not-read-only:text-base/6 pointer-coarse:not-read-only:text-base/6 placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed h-full py-0 [&[type=search]::-webkit-search-cancel-button]:appearance-none [&[type=search]::-webkit-search-decoration]:appearance-none [&[type=file]]:text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground"

  return (
    <span
      className={
        cn(
          "relative box-border inline-flex w-full min-w-0 rounded-lg text-sm/5 [--control-h:--spacing(9)] [--control-inset:--spacing(3)] [--textarea-block:--spacing(2.5)] [--textarea-min:--spacing(24)] h-(--control-h) data-[size=sm]:text-[0.8125rem]/4.5 data-[size=sm]:[--control-h:--spacing(8)] data-[size=sm]:[--control-inset:--spacing(2.5)] data-[size=sm]:[--textarea-block:--spacing(2)] data-[size=sm]:[--textarea-min:--spacing(20)] data-[size=lg]:[--control-h:--spacing(10)] data-[size=lg]:[--control-inset:--spacing(3.5)] data-[size=lg]:[--textarea-block:--spacing(3)] data-[size=lg]:[--textarea-min:--spacing(28)]",
          !unstyled &&
            "border border-input bg-background text-foreground transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none has-[input:focus-visible,textarea:focus-visible]:outline-2 has-[input:focus-visible,textarea:focus-visible]:outline-offset-2 has-[input:focus-visible,textarea:focus-visible]:outline-ring forced-colors:has-[input:focus-visible,textarea:focus-visible]:outline-[Highlight] has-[:read-only]:bg-muted has-[[aria-invalid=true],[data-invalid]]:not-has-[:disabled,[data-disabled]]:border-destructive has-[:disabled,[data-disabled]]:border-border has-[:disabled,[data-disabled]]:bg-muted has-[:disabled,[data-disabled]]:text-muted-foreground [@media(hover:hover)]:[&:not(:has(:disabled,[data-disabled],[aria-invalid=true],[data-invalid])):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))]",
          className
        ) || undefined
      }
      data-size={size}
      data-bcn="input"
      data-slot="input-control"
    >
      {nativeInput ? (
        (() => {
          const { style, ...rest } = props
          return (
            <input
              className={inputClassName}
              data-bcn="input"
              data-slot="input"
              size={typeof size === "number" ? size : undefined}
              style={typeof style === "function" ? undefined : style}
              {...rest}
            />
          )
        })()
      ) : (
        <InputPrimitive
          className={inputClassName}
          data-bcn="input"
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
        />
      )}
    </span>
  )
}

export { InputPrimitive }
