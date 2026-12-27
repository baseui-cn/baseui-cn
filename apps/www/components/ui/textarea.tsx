/*! @license MIT | baseui-cn/textarea | https://baseui-cn.com */
"use client"

import { Field as FieldPrimitive } from "@base-ui/react/field"
import { mergeProps } from "@base-ui/react/merge-props"
import type * as React from "react"
import { cn } from "@/lib/utils"

export type TextareaProps = React.ComponentPropsWithoutRef<"textarea"> &
  React.RefAttributes<HTMLTextAreaElement> & {
    size?: "sm" | "default" | "lg" | number
    unstyled?: boolean
  }

export function Textarea({
  className,
  size = "default",
  unstyled = false,
  ref,
  ...props
}: TextareaProps): React.ReactElement {
  return (
    <span
      className={
        cn(
          "relative box-border inline-flex w-full min-w-0 rounded-lg text-sm/5 [--control-h:--spacing(9)] [--control-inset:--spacing(3)] [--textarea-block:--spacing(2.5)] [--textarea-min:--spacing(24)] min-h-(--textarea-min) data-[size=sm]:[--control-inset:--spacing(2.5)] data-[size=sm]:[--textarea-block:--spacing(2)] data-[size=sm]:[--textarea-min:--spacing(20)] data-[size=lg]:[--control-h:--spacing(10)] data-[size=lg]:[--control-inset:--spacing(3.5)] data-[size=lg]:[--textarea-block:--spacing(3)] data-[size=lg]:[--textarea-min:--spacing(28)]",
          !unstyled &&
            "border border-input bg-background text-foreground transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none has-[input:focus-visible,textarea:focus-visible]:outline-2 has-[input:focus-visible,textarea:focus-visible]:outline-offset-2 has-[input:focus-visible,textarea:focus-visible]:outline-ring forced-colors:has-[input:focus-visible,textarea:focus-visible]:outline-[Highlight] has-[:read-only]:bg-muted has-[[aria-invalid=true],[data-invalid]]:not-has-[:disabled,[data-disabled]]:border-destructive has-[:disabled,[data-disabled]]:border-border has-[:disabled,[data-disabled]]:bg-muted has-[:disabled,[data-disabled]]:text-muted-foreground [@media(hover:hover)]:[&:not(:has(:disabled,[data-disabled],[aria-invalid=true],[data-invalid])):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))]",
          className
        ) || undefined
      }
      data-size={size}
      data-bcn="textarea"
      data-slot="textarea-control"
    >
      <FieldPrimitive.Control
        ref={ref}
        value={props.value}
        defaultValue={props.defaultValue}
        disabled={props.disabled}
        id={props.id}
        name={props.name}
        render={(defaultProps: React.ComponentProps<"textarea">) => (
          <textarea
            className="box-border w-full min-w-0 rounded-[inherit] border-0 bg-transparent px-[calc(var(--control-inset)-1px)] outline-none max-sm:not-read-only:text-base/6 pointer-coarse:not-read-only:text-base/6 placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed field-sizing-content min-h-[calc(var(--textarea-min)-2px)] resize-y py-[calc(var(--textarea-block)-1px)]"
            data-bcn="textarea"
            data-slot="textarea"
            {...mergeProps(defaultProps, props)}
          />
        )}
      />
    </span>
  )
}

export { FieldPrimitive }
