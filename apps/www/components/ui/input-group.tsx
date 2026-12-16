/*! @license MIT | baseui-cn/input-group | https://baseui-cn.com */
"use client"

import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"
import { Input, type InputProps } from "@/components/ui/input"
import { Textarea, type TextareaProps } from "@/components/ui/textarea"

const inputGroupAddonVariants = cva(
  "flex shrink-0 cursor-text items-center justify-center gap-1.5 text-muted-foreground select-none data-[align=inline-start]:-order-1 data-[align=inline-start]:ps-[calc(var(--control-inset)-1px)] data-[align=inline-end]:order-1 data-[align=inline-end]:pe-[calc(var(--control-inset)-1px)] data-[align=block-start]:-order-1 data-[align=block-end]:order-1 data-[align^=block]:w-full data-[align^=block]:justify-start data-[align^=block]:px-[calc(var(--control-inset)-1px)] data-[align^=block]:py-2 has-[button,a,[role=button]]:data-[align]:p-[3px] [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:shrink-0",
  {
    defaultVariants: { align: "inline-start" },
    variants: {
      align: { "block-end": "", "block-start": "", "inline-end": "", "inline-start": "" },
    },
  }
)

export function InputGroup({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative box-border inline-flex w-full min-w-0 rounded-lg text-sm/5 [--control-h:--spacing(9)] [--control-inset:--spacing(3)] [--textarea-block:--spacing(2.5)] [--textarea-min:--spacing(24)] min-h-(--control-h) items-center border border-input bg-background text-foreground has-[[data-slot=input-control][data-size=sm],[data-slot=textarea-control][data-size=sm]]:text-[0.8125rem]/4.5 has-[[data-slot=input-control][data-size=sm],[data-slot=textarea-control][data-size=sm]]:[--control-h:--spacing(8)] has-[[data-slot=input-control][data-size=sm],[data-slot=textarea-control][data-size=sm]]:[--control-inset:--spacing(2.5)] has-[[data-slot=input-control][data-size=sm],[data-slot=textarea-control][data-size=sm]]:[--textarea-block:--spacing(2)] has-[[data-slot=input-control][data-size=sm],[data-slot=textarea-control][data-size=sm]]:[--textarea-min:--spacing(20)] has-[[data-slot=input-control][data-size=lg],[data-slot=textarea-control][data-size=lg]]:[--control-h:--spacing(10)] has-[[data-slot=input-control][data-size=lg],[data-slot=textarea-control][data-size=lg]]:[--control-inset:--spacing(3.5)] has-[[data-slot=input-control][data-size=lg],[data-slot=textarea-control][data-size=lg]]:[--textarea-block:--spacing(3)] has-[[data-slot=input-control][data-size=lg],[data-slot=textarea-control][data-size=lg]]:[--textarea-min:--spacing(28)] transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none has-[input:focus-visible,textarea:focus-visible]:outline-2 has-[input:focus-visible,textarea:focus-visible]:outline-offset-2 has-[input:focus-visible,textarea:focus-visible]:outline-ring forced-colors:has-[input:focus-visible,textarea:focus-visible]:outline-[Highlight] has-[input:read-only,textarea:read-only]:bg-muted has-[input[aria-invalid=true],textarea[aria-invalid=true],input[data-invalid],textarea[data-invalid]]:not-has-[input:disabled,textarea:disabled]:border-destructive has-[input:disabled,textarea:disabled]:border-border has-[input:disabled,textarea:disabled]:bg-muted has-[input:disabled,textarea:disabled]:text-muted-foreground [@media(hover:hover)]:[&:not(:has(input:disabled,textarea:disabled,[aria-invalid=true],[data-invalid])):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))] has-[[data-align=block-start],[data-align=block-end]]:flex-col has-[[data-align=block-start],[data-align=block-end]]:items-stretch *:data-[slot=input-control]:min-w-0 *:data-[slot=input-control]:flex-1 *:data-[slot=input-control]:rounded-[inherit] *:data-[slot=input-control]:border-0 *:data-[slot=input-control]:bg-transparent *:data-[slot=input-control]:outline-none *:data-[slot=input-control]:h-[calc(var(--control-h)-2px)] *:data-[slot=textarea-control]:min-w-0 *:data-[slot=textarea-control]:flex-1 *:data-[slot=textarea-control]:rounded-[inherit] *:data-[slot=textarea-control]:border-0 *:data-[slot=textarea-control]:bg-transparent *:data-[slot=textarea-control]:outline-none *:data-[slot=textarea-control]:min-h-[calc(var(--textarea-min)-2px)] [&_[data-slot=textarea]]:resize-none has-[[data-align=inline-start]]:[&_[data-slot=input]]:ps-1.5 has-[[data-align=inline-end]]:[&_[data-slot=input]]:pe-1.5 [&_:is(button,[role=button])]:shrink-0 *:data-[slot=button]:m-[3px]",
        className
      )}
      data-bcn="input-group"
      data-slot="input-group"
      role="group"
      {...props}
    />
  )
}

export function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>): React.ReactElement {
  return (
    <div
      className={cn(inputGroupAddonVariants({ align }), className)}
      data-align={align}
      data-bcn="input-group"
      data-slot="input-group-addon"
      onMouseDown={(e: React.MouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement
        const isInteractive = target.closest(
          "button, a, input, select, textarea, [role='button'], [role='combobox'], [role='listbox'], [data-slot='select-trigger']"
        )
        if (isInteractive) return
        e.preventDefault()
        const parent = e.currentTarget.parentElement
        const input = parent?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          "input, textarea"
        )
        if (input && !parent?.querySelector("input:focus, textarea:focus")) {
          input.focus()
        }
      }}
      {...props}
    />
  )
}

export function InputGroupText({
  className,
  ...props
}: React.ComponentProps<"span">): React.ReactElement {
  return (
    <span
      data-bcn="input-group"
      className={cn(
        "flex items-center gap-1.5 whitespace-nowrap text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='size-'])]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

export function InputGroupInput({ className, ...props }: InputProps): React.ReactElement {
  return <Input data-bcn="input-group" className={className} unstyled {...props} />
}

export function InputGroupTextarea({ className, ...props }: TextareaProps): React.ReactElement {
  return <Textarea data-bcn="input-group" className={className} unstyled {...props} />
}
