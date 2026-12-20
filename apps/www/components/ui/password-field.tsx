/*! @license MIT | baseui-cn/password-field | https://baseui-cn.com */
"use client"

import * as React from "react"
import { PasswordFieldPreview as PasswordFieldPrimitive } from "@base-ui/react/password-field"
import { Eye, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"

type PasswordFieldSize = "sm" | "default" | "lg"

const PasswordFieldSizeContext = React.createContext<PasswordFieldSize>("default")

export interface PasswordFieldProps extends Omit<PasswordFieldPrimitive.Input.Props, "size"> {
  /** Height and padding of the control. */
  size?: PasswordFieldSize
  /** Whether the password is revealed. Use with `onRevealedChange`. */
  revealed?: boolean
  /** Whether the password starts revealed. */
  defaultRevealed?: boolean
  /** Called when the visibility toggle, a form submit or a form reset changes visibility. */
  onRevealedChange?: PasswordFieldPrimitive.Root.Props["onRevealedChange"]
  /** Disables the input and the toggle. */
  disabled?: boolean
  /** Accessible label for the visibility toggle. */
  toggleLabel?: string
  /** Hides the visibility toggle. */
  hideToggle?: boolean
  /** Class names for the outer control. `className` styles the input itself. */
  groupClassName?: string
}

/**
 * A password input with a built-in show/hide toggle. Use it inside `Field` for labels,
 * descriptions and validation.
 */
export function PasswordField({
  size = "default",
  revealed,
  defaultRevealed,
  onRevealedChange,
  disabled,
  toggleLabel = "Show password",
  hideToggle = false,
  groupClassName,
  id,
  ...props
}: PasswordFieldProps): React.ReactElement {
  return (
    <PasswordFieldRoot
      data-bcn="password-field"
      id={id}
      revealed={revealed}
      defaultRevealed={defaultRevealed}
      onRevealedChange={onRevealedChange}
      disabled={disabled}
      size={size}
    >
      <PasswordFieldGroup className={groupClassName}>
        <PasswordFieldInput {...props} />
        {hideToggle ? null : <PasswordFieldToggle aria-label={toggleLabel} />}
      </PasswordFieldGroup>
    </PasswordFieldRoot>
  )
}

export interface PasswordFieldRootProps extends PasswordFieldPrimitive.Root.Props {
  size?: PasswordFieldSize
}

export function PasswordFieldRoot({
  size = "default",
  ...props
}: PasswordFieldRootProps): React.ReactElement {
  return (
    <PasswordFieldSizeContext.Provider value={size}>
      <PasswordFieldPrimitive.Root {...props} />
    </PasswordFieldSizeContext.Provider>
  )
}

export function PasswordFieldGroup({
  className,
  ...props
}: PasswordFieldPrimitive.Group.Props): React.ReactElement {
  const size = React.useContext(PasswordFieldSizeContext)

  return (
    <PasswordFieldPrimitive.Group
      data-bcn="password-field"
      data-slot="password-field"
      data-size={size}
      className={(state) =>
        cn(
          "relative box-border flex w-full min-w-0 items-center rounded-lg border border-input bg-background text-sm/5 text-foreground [--control-h:--spacing(9)] [--control-inset:--spacing(3)] h-(--control-h) transition-[border-color,background-color] duration-100 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none data-[size=sm]:text-[0.8125rem]/4.5 data-[size=sm]:[--control-h:--spacing(8)] data-[size=sm]:[--control-inset:--spacing(2.5)] data-[size=lg]:[--control-h:--spacing(10)] data-[size=lg]:[--control-inset:--spacing(3.5)] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring forced-colors:has-[input:focus-visible]:outline-[Highlight] has-[[aria-invalid=true],[data-invalid]]:not-data-[disabled]:border-destructive data-[invalid]:not-data-[disabled]:border-destructive data-[disabled]:border-border data-[disabled]:bg-muted data-[disabled]:text-muted-foreground [@media(hover:hover)]:[&:not([data-disabled],[data-invalid],:has([aria-invalid=true],[data-invalid])):hover]:border-[color-mix(in_oklab,var(--input)_75%,var(--foreground))]",
          typeof className === "function" ? className(state) : className
        )
      }
      {...props}
    />
  )
}

export function PasswordFieldInput({
  className,
  ...props
}: PasswordFieldPrimitive.Input.Props): React.ReactElement {
  return (
    <PasswordFieldPrimitive.Input
      data-bcn="password-field"
      data-slot="password-field-input"
      className={(state) =>
        cn(
          "box-border h-full w-full min-w-0 flex-1 rounded-[inherit] border-0 bg-transparent py-0 ps-[calc(var(--control-inset)-1px)] pe-1 outline-none placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed max-sm:text-base/6 pointer-coarse:text-base/6 last:pe-[calc(var(--control-inset)-1px)] [&::-ms-reveal]:hidden",
          typeof className === "function" ? className(state) : className
        )
      }
      {...props}
    />
  )
}

export interface PasswordFieldToggleProps extends PasswordFieldPrimitive.Toggle.Props {
  /** Replaces the default eye icons. */
  children?: React.ReactNode
}

export function PasswordFieldToggle({
  className,
  children,
  ...props
}: PasswordFieldToggleProps): React.ReactElement {
  return (
    <PasswordFieldPrimitive.Toggle
      data-bcn="password-field"
      data-slot="password-field-toggle"
      className={(state) =>
        cn(
          "me-1 inline-flex size-[calc(var(--control-h)-10px)] shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [@media(hover:hover)]:hover:bg-muted [@media(hover:hover)]:hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className
        )
      }
      {...props}
    >
      {children ?? (
        <>
          <PasswordFieldPrimitive.ToggleIndicator
            match="off"
            data-bcn="password-field"
            data-slot="password-field-indicator"
            className="inline-flex"
          >
            <Eye aria-hidden="true" />
          </PasswordFieldPrimitive.ToggleIndicator>
          <PasswordFieldPrimitive.ToggleIndicator
            match="on"
            data-bcn="password-field"
            data-slot="password-field-indicator"
            className="inline-flex"
          >
            <EyeOff aria-hidden="true" />
          </PasswordFieldPrimitive.ToggleIndicator>
        </>
      )}
    </PasswordFieldPrimitive.Toggle>
  )
}

export { PasswordFieldPrimitive }
