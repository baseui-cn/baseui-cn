/*! @license MIT | baseui-cn/otp-field | https://baseui-cn.com */
"use client"

import * as React from "react"
import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

type OTPFieldSize = "sm" | "default" | "lg"

export interface OTPFieldProps extends Omit<
  OTPFieldPrimitive.Root.Props,
  "className" | "autoSubmit" | "onValueChange"
> {
  className?: string
  size?: OTPFieldSize
  autoSubmit?: boolean
  onValueChange?: OTPFieldPrimitive.Root.Props["onValueChange"]
}

export interface OTPFieldInputProps extends Omit<
  OTPFieldPrimitive.Input.Props,
  "className" | "size"
> {
  className?: string
  size?: OTPFieldSize
}

export interface OTPFieldSeparatorProps extends Omit<
  OTPFieldPrimitive.Separator.Props,
  "className"
> {
  className?: string
  size?: OTPFieldSize
}

const OTPFieldSizeContext = React.createContext<OTPFieldSize>("default")

const otpFieldRootVariants = cva("flex w-full min-w-0 items-center gap-2")

const otpFieldInputVariants = cva(
  "m-0 box-border h-11 w-10 shrink-0 rounded-lg border border-input bg-card p-0 text-center font-mono text-lg/none font-semibold text-foreground uppercase transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none placeholder:text-muted-foreground placeholder:opacity-100 data-[filled]:bg-muted read-only:bg-muted data-[readonly]:bg-muted data-[invalid]:border-destructive aria-invalid:border-destructive disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[data-readonly],[data-invalid],[aria-invalid=true]):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))]",
  {
    variants: {
      size: {
        sm: "h-10 w-9 text-base/none",
        default: "",
        lg: "h-12 w-11 text-xl/none",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

const otpFieldSeparatorVariants = cva(
  "flex w-4 shrink-0 items-center justify-center text-sm text-muted-foreground",
  {
    variants: {
      size: {
        sm: "w-3 text-xs",
        default: "",
        lg: "w-5 text-base",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

export function OTPField({
  className,
  size = "default",
  autoSubmit = false,
  onValueChange,
  length,
  value,
  ...props
}: OTPFieldProps): React.ReactElement {
  const rootRef = React.useRef<React.ElementRef<typeof OTPFieldPrimitive.Root>>(null)
  const lastValueRef = React.useRef(typeof value === "string" ? value : "")
  const submitFrameRef = React.useRef<number | null>(null)
  const submitQueuedRef = React.useRef(false)

  React.useEffect(() => {
    if (typeof value === "string") {
      lastValueRef.current = value
    }
  }, [value])

  React.useEffect(() => {
    return () => {
      if (submitFrameRef.current !== null) {
        cancelAnimationFrame(submitFrameRef.current)
      }
    }
  }, [])

  const handleValueChange = React.useCallback<NonNullable<OTPFieldProps["onValueChange"]>>(
    (nextValue, eventDetails) => {
      onValueChange?.(nextValue, eventDetails)

      const targetLength = typeof length === "number" ? length : 0
      if (!autoSubmit || targetLength < 1) {
        lastValueRef.current = nextValue
        return
      }

      const wasComplete = lastValueRef.current.length >= targetLength
      const isComplete = nextValue.length >= targetLength

      if (!isComplete) {
        submitQueuedRef.current = false
      }

      if (!wasComplete && isComplete && !submitQueuedRef.current) {
        submitQueuedRef.current = true

        queueMicrotask(() => {
          submitFrameRef.current = requestAnimationFrame(() => {
            submitFrameRef.current = null
            submitQueuedRef.current = false

            const form = rootRef.current?.closest("form")
            if (form instanceof HTMLFormElement) {
              form.requestSubmit()
            }
          })
        })
      }

      lastValueRef.current = nextValue
    },
    [autoSubmit, length, onValueChange]
  )

  return (
    <OTPFieldSizeContext.Provider value={size}>
      <OTPFieldPrimitive.Root
        ref={rootRef}
        className={cn(otpFieldRootVariants(), className)}
        data-size={size}
        data-bcn="otp-field"
        data-slot="otp-field"
        autoSubmit={false}
        length={length}
        onValueChange={handleValueChange}
        value={value}
        {...props}
      />
    </OTPFieldSizeContext.Provider>
  )
}

export function OTPFieldInput({
  className,
  size,
  ...props
}: OTPFieldInputProps): React.ReactElement {
  const inheritedSize = React.useContext(OTPFieldSizeContext)

  return (
    <OTPFieldPrimitive.Input
      className={cn(otpFieldInputVariants({ size: size ?? inheritedSize }), className)}
      data-bcn="otp-field"
      data-slot="otp-field-input"
      {...props}
    />
  )
}

export function OTPFieldSeparator({
  className,
  size,
  ...props
}: OTPFieldSeparatorProps): React.ReactElement {
  const inheritedSize = React.useContext(OTPFieldSizeContext)

  return (
    <OTPFieldPrimitive.Separator
      className={cn(otpFieldSeparatorVariants({ size: size ?? inheritedSize }), className)}
      data-bcn="otp-field"
      data-slot="otp-field-separator"
      {...props}
    />
  )
}

export { OTPFieldPrimitive }
