/*! @license MIT | baseui-cn/number-field | https://baseui-cn.com */
"use client"

import { createContext, type ReactNode, useContext, useId } from "react"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

//Icons
import { MinusIcon, PlusIcon } from "lucide-react"

const NumberFieldContext = createContext<{
  fieldId: string
  size: "sm" | "default" | "lg"
} | null>(null)

const numberFieldGroupVariants = cva(
  "relative box-border inline-flex h-(--control-h) w-full min-w-0 items-center rounded-lg border border-input bg-card text-sm/5 [--control-h:--spacing(9)] [--control-inset:--spacing(3)] transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none has-[input:read-only]:bg-muted [&:is([data-invalid],:has(input[aria-invalid=true])):not([data-disabled])]:border-destructive has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring forced-colors:has-[input:focus-visible]:outline-[Highlight] data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground [@media(hover:hover)]:[&:not([data-disabled],[data-invalid],:has(input[aria-invalid=true])):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))] pointer-coarse:min-h-[46px] pointer-coarse:has-[>div>[data-slot=number-field-increment]+[data-slot=number-field-decrement]]:min-h-[94px]",
  {
    variants: {
      size: {
        sm: "text-[0.8125rem]/4.5 [--control-h:--spacing(8)] [--control-inset:--spacing(2.5)]",
        default: "",
        lg: "[--control-h:--spacing(10)] [--control-inset:--spacing(3.5)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)
const numberFieldButtonVariants = cva(
  "relative inline-flex w-[calc(var(--control-h)-2px)] shrink-0 cursor-pointer items-center justify-center self-stretch rounded-[max(0px,calc(var(--radius)-1px))] border-0 bg-transparent p-0 text-foreground transition-[background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&:not(:disabled,[data-disabled],[data-readonly]):active]:bg-secondary [&:is(:disabled,[data-disabled],[data-readonly])]:cursor-not-allowed [&:is(:disabled,[data-disabled],[data-readonly])]:text-muted-foreground [[data-slot=number-field-group][data-readonly]_&]:cursor-default focus-visible:z-1 focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring forced-colors:focus-visible:outline-[Highlight] [@media(hover:hover)]:[&:not(:disabled,[data-disabled],[data-readonly],:active):hover]:bg-muted pointer-coarse:min-h-11 pointer-coarse:min-w-11",
  {
    variants: {
      size: { sm: "w-7.5", default: "", lg: "w-9.5" },
    },
    defaultVariants: { size: "default" },
  }
)
const numberFieldInputVariants = cva(
  "box-border w-full min-w-0 rounded-[inherit] border-0 bg-transparent px-[calc(var(--control-inset)-1px)] outline-none max-sm:not-read-only:text-base/6 pointer-coarse:not-read-only:text-base/6 placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed h-full py-0 [&[type=search]::-webkit-search-cancel-button]:appearance-none [&[type=search]::-webkit-search-decoration]:appearance-none [&[type=file]]:text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground flex-1 text-center tabular-nums",
  {
    variants: {
      size: {
        sm: "text-[0.8125rem]/4.5 [--control-inset:--spacing(2.5)]",
        default: "",
        lg: "text-sm/5 [--control-inset:--spacing(3.5)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function NumberField({
  id,
  className,
  size = "default",
  ...props
}: NumberFieldPrimitive.Root.Props & VariantProps<typeof numberFieldGroupVariants>) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const sizeValue = size ?? "default"

  return (
    <NumberFieldContext.Provider value={{ fieldId, size: sizeValue }}>
      <NumberFieldPrimitive.Root
        className={cn("flex w-full min-w-0 flex-col items-start gap-1.5", className)}
        data-size={sizeValue}
        data-bcn="number-field"
        data-slot="number-field"
        id={fieldId}
        {...props}
      />
    </NumberFieldContext.Provider>
  )
}

function NumberFieldGroup({
  className,
  size: sizeProp,
  ...props
}: NumberFieldPrimitive.Group.Props & Partial<VariantProps<typeof numberFieldGroupVariants>>) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error("NumberFieldGroup must be used within a NumberField component.")
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.Group
      className={cn(numberFieldGroupVariants({ size }), className)}
      data-bcn="number-field"
      data-slot="number-field-group"
      {...props}
    />
  )
}

function NumberFieldDecrement({
  className,
  size: sizeProp,
  children,
  ...props
}: NumberFieldPrimitive.Decrement.Props &
  Partial<VariantProps<typeof numberFieldButtonVariants>> & {
    children?: React.ReactNode
  }) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error("NumberFieldDecrement must be used within a NumberField component.")
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.Decrement
      className={cn(numberFieldButtonVariants({ size }), className)}
      data-bcn="number-field"
      data-slot="number-field-decrement"
      tabIndex={0}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden="true" />}
    </NumberFieldPrimitive.Decrement>
  )
}

function NumberFieldIncrement({
  className,
  size: sizeProp,
  children,
  ...props
}: NumberFieldPrimitive.Increment.Props &
  Partial<VariantProps<typeof numberFieldButtonVariants>> & {
    children?: ReactNode
  }) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error("NumberFieldIncrement must be used within a NumberField component.")
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.Increment
      className={cn(numberFieldButtonVariants({ size }), className)}
      data-bcn="number-field"
      data-slot="number-field-increment"
      tabIndex={0}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden="true" />}
    </NumberFieldPrimitive.Increment>
  )
}

function NumberFieldInput({
  className,
  size: sizeProp,
  ...props
}: NumberFieldPrimitive.Input.Props & Partial<VariantProps<typeof numberFieldInputVariants>>) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error("NumberFieldInput must be used within a NumberField component.")
  }
  const size = sizeProp ?? context.size

  return (
    <NumberFieldPrimitive.Input
      className={cn(numberFieldInputVariants({ size }), className)}
      data-bcn="number-field"
      data-slot="number-field-input"
      {...props}
    />
  )
}

function NumberFieldScrubArea({
  className,
  label,
  ...props
}: NumberFieldPrimitive.ScrubArea.Props & {
  label: string
}) {
  const context = useContext(NumberFieldContext)
  if (!context) {
    throw new Error(
      "NumberFieldScrubArea must be used within a NumberField component for accessibility."
    )
  }

  return (
    <NumberFieldPrimitive.ScrubArea
      className={cn(
        "flex cursor-ew-resize [&:is([data-disabled],[data-readonly])_label]:cursor-default",
        className
      )}
      data-bcn="number-field"
      data-slot="number-field-scrub-area"
      {...props}
    >
      <Label className="cursor-ew-resize" htmlFor={context.fieldId}>
        {label}
      </Label>
      <NumberFieldPrimitive.ScrubAreaCursor className="drop-shadow-[0_1px_1px_#0008] filter">
        <CursorGrowIcon />
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  )
}

function CursorGrowIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      data-bcn="number-field"
      fill="black"
      height="14"
      stroke="white"
      viewBox="0 0 24 14"
      width="26"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" />
    </svg>
  )
}

export {
  NumberField,
  NumberFieldScrubArea,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldGroup,
  NumberFieldInput,
}
