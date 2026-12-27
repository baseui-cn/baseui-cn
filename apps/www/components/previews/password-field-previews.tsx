"use client"

import * as React from "react"
import { Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import {
  PasswordField,
  PasswordFieldGroup,
  PasswordFieldInput,
  PasswordFieldRoot,
  PasswordFieldToggle,
} from "@/components/ui/password-field"

function PasswordFieldDemoPreview() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Password</FieldLabel>
      <PasswordField name="password" placeholder="Enter your password" />
    </Field>
  )
}

function PasswordFieldSizesPreview() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <PasswordField size="sm" aria-label="Small password" placeholder="Small" />
      <PasswordField aria-label="Default password" placeholder="Default" />
      <PasswordField size="lg" aria-label="Large password" placeholder="Large" />
    </div>
  )
}

const rules = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "One number", test: (value: string) => /\d/.test(value) },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
]

function PasswordFieldFormPreview() {
  const [password, setPassword] = React.useState("")
  const [saved, setSaved] = React.useState(false)

  return (
    <Form
      className="w-full max-w-sm"
      onFormSubmit={() => {
        setSaved(true)
      }}
    >
      <Field
        name="newPassword"
        validate={(value) => {
          const text = String(value ?? "")
          const failed = rules.find((rule) => !rule.test(text))
          return failed ? `${failed.label} is required.` : null
        }}
      >
        <FieldLabel>New password</FieldLabel>
        <PasswordField
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onValueChange={(value) => {
            setPassword(value)
            setSaved(false)
          }}
        />
        <FieldDescription>The password hides again when the form is submitted.</FieldDescription>
        <FieldError />
      </Field>
      <ul className="grid gap-1 text-sm" aria-label="Password requirements">
        {rules.map((rule) => {
          const met = rule.test(password)
          return (
            <li
              key={rule.label}
              className={met ? "text-success" : "text-muted-foreground"}
              data-met={met || undefined}
            >
              {met ? "✓" : "•"} {rule.label}
            </li>
          )
        })}
      </ul>
      <Button type="submit" className="w-full">
        Update password
      </Button>
      {saved ? <p className="text-sm text-success">Password updated.</p> : null}
    </Form>
  )
}

function PasswordFieldControlledPreview() {
  const [revealed, setRevealed] = React.useState(false)

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field>
        <FieldLabel>API secret</FieldLabel>
        <PasswordField
          defaultValue="sk_live_51HxQ2kLz9"
          revealed={revealed}
          onRevealedChange={setRevealed}
          toggleLabel="Show secret"
          readOnly
          className="font-mono"
        />
      </Field>
      <p className="text-sm text-muted-foreground">
        The secret is <span className="text-foreground">{revealed ? "visible" : "hidden"}</span>.
      </p>
    </div>
  )
}

function PasswordFieldCompositionPreview() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Vault passphrase</FieldLabel>
      <PasswordFieldRoot>
        <PasswordFieldGroup>
          <Lock aria-hidden="true" className="ms-3 size-4 shrink-0 text-muted-foreground" />
          <PasswordFieldInput placeholder="Passphrase" className="ps-2" />
          <PasswordFieldToggle aria-label="Show passphrase" />
        </PasswordFieldGroup>
      </PasswordFieldRoot>
    </Field>
  )
}

function PasswordFieldDisabledPreview() {
  return (
    <Field className="w-full max-w-sm" disabled>
      <FieldLabel>Password</FieldLabel>
      <PasswordField defaultValue="hunter22" disabled />
    </Field>
  )
}

export const passwordFieldPreviewMap: Record<string, React.ComponentType> = {
  "password-field": PasswordFieldDemoPreview,
  "password-field-demo": PasswordFieldDemoPreview,
  "password-field-sizes": PasswordFieldSizesPreview,
  "password-field-form": PasswordFieldFormPreview,
  "password-field-controlled": PasswordFieldControlledPreview,
  "password-field-composition": PasswordFieldCompositionPreview,
  "password-field-disabled": PasswordFieldDisabledPreview,
}
