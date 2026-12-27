/*! @license MIT | baseui-cn/record-form | https://baseui-cn.com */
"use client"

/**
 * Record Form: the create, edit and delete flow for any record, in a drawer or
 * on its own page. Describe the fields once; validation, server errors, unsaved
 * changes and saving states are handled.
 *
 *   <RecordFormDrawer
 *     open={open}
 *     onOpenChange={setOpen}
 *     title="New contact"
 *     fields={fields}
 *     onSubmit={(values) => createContact(values)}
 *   />
 *
 * Reject from `onSubmit` with `new RecordFormError(message, { email: "Already in use." })`
 * to show errors beside the fields they belong to.
 *
 * `useOptimisticRecords` shows a change in your list at once and takes it back if
 * saving fails. `DeleteRecordDialog` asks first, and can ask for the name to be typed.
 */

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DatePickerInput } from "@/components/ui/date-picker"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

/** Text, numbers, dates ("2026-12-31") and choices are strings; switches are booleans. */
export type RecordFormValues = Record<string, string | boolean>

export interface RecordFormField {
  name: string
  label: string
  type?: "text" | "email" | "tel" | "url" | "number" | "textarea" | "select" | "date" | "switch"
  description?: string
  placeholder?: string
  required?: boolean
  options?: { value: string; label: string }[]
  /** Shares a row with the next half-width field when there is room. */
  half?: boolean
  /** Starts a new group with this heading. */
  section?: string
  autoComplete?: string
  maxLength?: number
  /** Return a message when the value is wrong. Runs after the built-in checks. */
  validate?: (value: string | boolean, values: RecordFormValues) => string | undefined
}

/** Reject with this from `onSubmit` to put messages beside fields. */
export class RecordFormError extends Error {
  fields: Record<string, string>
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message)
    this.name = "RecordFormError"
    this.fields = fields
  }
}

/* -------------------------------------------------------------------------------------------------
 * Form
 * -----------------------------------------------------------------------------------------------*/

export interface RecordFormProps {
  fields: RecordFormField[]
  /** Starting values. Mount with a new `key` to load another record. */
  values?: Partial<RecordFormValues>
  submitLabel?: string
  cancelLabel?: string
  /** Runs once everything is valid. While the promise is pending the form is busy. */
  onSubmit: (values: RecordFormValues) => void | Promise<unknown>
  onCancel?: () => void
  /** Tells you whether there is something to lose, for example to warn before leaving the page. */
  onDirtyChange?: (dirty: boolean) => void
  /** Extra action at the start of the footer, such as Delete. */
  footerStart?: React.ReactNode
  className?: string
  bodyClassName?: string
  footerClassName?: string
}

export function RecordForm({
  fields,
  values: initial,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  onSubmit,
  onCancel,
  onDirtyChange,
  footerStart,
  className,
  bodyClassName,
  footerClassName,
}: RecordFormProps) {
  const id = React.useId()
  const form = React.useRef<HTMLFormElement>(null)
  const [start] = React.useState(() => startValues(fields, initial))
  const [values, setValues] = React.useState(start)
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({})
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const dirty = fields.some((field) => values[field.name] !== start[field.name])

  const report = React.useRef(onDirtyChange)
  React.useEffect(() => {
    report.current = onDirtyChange
  })
  React.useEffect(() => report.current?.(dirty), [dirty])

  const focusFirst = (found: Record<string, string>) => {
    const first = fields.find((field) => found[field.name])
    // After the messages render, so a screen reader reads them with the field.
    requestAnimationFrame(() => {
      const control = form.current?.querySelector<HTMLElement>(`[data-field="${first?.name}"]`)
      // The date picker has its button inside.
      ;(control?.querySelector("button") ?? control)?.focus()
    })
  }

  const change = (field: RecordFormField, value: string | boolean) => {
    const next = { ...values, [field.name]: value }
    setValues(next)
    // Only correct people while they fix a mistake, not while they type for the first time.
    if (errors[field.name]) {
      const message = check(field, next)
      setErrors((current) => ({ ...current, [field.name]: message }))
    }
  }

  const submit = async () => {
    if (busy) return
    const found = Object.fromEntries(
      fields.flatMap((field) => {
        const message = check(field, values)
        return message ? [[field.name, message]] : []
      })
    )
    setErrors(found)
    setError(null)
    if (Object.keys(found).length) return focusFirst(found)
    setBusy(true)
    try {
      await onSubmit(trimmed(values))
    } catch (cause) {
      setError(messageOf(cause))
      if (cause instanceof RecordFormError && Object.keys(cause.fields).length) {
        setErrors(cause.fields)
        focusFirst(cause.fields)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      aria-busy={busy}
      className={cn("@container flex min-h-0 flex-col", className)}
      data-bcn="record-form"
      data-slot="record-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void submit()
      }}
      ref={form}
    >
      <div className={cn("grid grid-cols-1 gap-x-4 gap-y-5 @sm:grid-cols-2", bodyClassName)}>
        {fields.map((field) => (
          <React.Fragment key={field.name}>
            {field.section ? (
              <h3 className="col-span-full border-t border-border pt-5 text-sm/5 font-semibold first:border-0 first:pt-0">
                {field.section}
              </h3>
            ) : null}
            <FormField
              className={field.half ? undefined : "col-span-full"}
              disabled={busy}
              error={errors[field.name]}
              field={field}
              id={`${id}-${field.name}`}
              onBlur={() => {
                // Say so early when something was filled in wrongly, but not for skipped fields.
                const message = values[field.name] ? check(field, values) : undefined
                if (message) setErrors((current) => ({ ...current, [field.name]: message }))
              }}
              onChange={(value) => change(field, value)}
              value={values[field.name]}
            />
          </React.Fragment>
        ))}
      </div>
      <div className={cn("mt-6 flex flex-col gap-3", footerClassName)}>
        {error ? (
          <p className="text-sm/5 text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          {footerStart}
          <div className="ms-auto flex gap-2">
            {onCancel ? (
              <Button disabled={busy} onClick={onCancel} variant="outline">
                {cancelLabel}
              </Button>
            ) : null}
            <Button loading={busy} type="submit">
              {submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}

interface FormFieldProps {
  id: string
  field: RecordFormField
  value: string | boolean
  error?: string
  disabled: boolean
  className?: string
  onChange: (value: string | boolean) => void
  onBlur: () => void
}

function FormField({
  id,
  field,
  value,
  error,
  disabled,
  className,
  onChange,
  onBlur,
}: FormFieldProps) {
  const text = String(value)
  const describedBy =
    [field.description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(" ") ||
    undefined
  const control = {
    id,
    disabled,
    "data-field": field.name,
    "aria-describedby": describedBy,
    "aria-invalid": error ? true : undefined,
    "aria-required": field.required || undefined,
  }
  const label = (
    <label className="text-sm/5 font-medium" htmlFor={id} id={`${id}-label`}>
      {field.label}
      {field.required ? null : field.type === "switch" ? null : (
        <span className="font-normal text-muted-foreground"> (optional)</span>
      )}
    </label>
  )
  const notes = (
    <>
      {field.description ? (
        <p className="text-xs/4.5 text-muted-foreground" id={`${id}-description`}>
          {field.description}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs/4.5 text-destructive" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </>
  )

  if (field.type === "date") {
    return (
      <div
        data-bcn="record-form"
        aria-describedby={describedBy}
        className={cn("flex min-w-0 flex-col gap-1.5", className)}
        data-field={field.name}
        role="group"
      >
        <DatePickerInput
          className="w-full"
          clearable={!field.required}
          disabled={disabled}
          label={field.required ? field.label : `${field.label} (optional)`}
          onValueChange={(next) => onChange(next ? toDay(next) : "")}
          placeholder={field.placeholder ?? "Pick a date"}
          triggerClassName={cn("w-full text-sm/5", error && "border-destructive")}
          value={text ? fromDay(text) : undefined}
        />
        {notes}
      </div>
    )
  }
  if (field.type === "switch") {
    return (
      <div
        data-bcn="record-form"
        className={cn("flex items-start justify-between gap-4", className)}
      >
        <div className="flex min-w-0 flex-col gap-1">
          {label}
          {notes}
        </div>
        <Switch {...control} checked={value === true} onCheckedChange={(next) => onChange(next)} />
      </div>
    )
  }

  return (
    <div data-bcn="record-form" className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {label}
      {field.type === "textarea" ? (
        <Textarea
          {...control}
          maxLength={field.maxLength}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          rows={4}
          value={text}
        />
      ) : field.type === "select" ? (
        <Select
          disabled={disabled}
          items={field.options ?? []}
          onValueChange={(next) => onChange(next ?? "")}
          value={text || null}
        >
          <SelectTrigger {...control} aria-labelledby={`${id}-label`} className="w-full">
            <SelectValue placeholder={field.placeholder ?? "Choose one"} />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          {...control}
          autoComplete={field.autoComplete ?? "off"}
          inputMode={field.type === "number" ? "decimal" : undefined}
          maxLength={field.maxLength}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          // A number input drops what it can't read, so the reader never learns what was wrong.
          type={field.type === "number" ? "text" : (field.type ?? "text")}
          value={text}
        />
      )}
      {notes}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Drawer
 * -----------------------------------------------------------------------------------------------*/

export interface RecordFormDrawerProps extends Omit<
  RecordFormProps,
  "onCancel" | "onDirtyChange" | "className" | "bodyClassName" | "footerClassName"
> {
  open: boolean
  /** Closing with unsaved changes asks first. The drawer closes itself after a save. */
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
}

export function RecordFormDrawer({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  ...form
}: RecordFormDrawerProps) {
  const [dirty, setDirty] = React.useState(false)
  const content = React.useRef<HTMLDivElement>(null)
  const [asking, setAsking] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const close = () => {
    setAsking(false)
    setDirty(false)
    onOpenChange(false)
  }
  const requestClose = () => {
    if (busy) return
    if (dirty) setAsking(true)
    else close()
  }

  return (
    <Drawer
      data-bcn="record-form"
      onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
      open={open}
    >
      <DrawerContent
        className="overflow-hidden data-[side=right]:w-[min(30rem,calc(100%-16px))]"
        // Start in the first field, except on touch, where the keyboard would cover the form.
        initialFocus={(type) =>
          type === "touch" || content.current?.querySelector<HTMLElement>("[data-field]") || true
        }
        ref={content}
      >
        <DrawerHeader className="border-b border-border">
          <DrawerTitle>{title}</DrawerTitle>
          {description ? <DrawerDescription>{description}</DrawerDescription> : null}
        </DrawerHeader>
        <RecordForm
          {...form}
          bodyClassName="min-h-0 flex-1 content-start overflow-y-auto overscroll-contain p-6"
          className="flex-1"
          footerClassName="mt-0 border-t border-border px-6 py-4"
          onCancel={requestClose}
          onDirtyChange={setDirty}
          onSubmit={async (values) => {
            setBusy(true)
            try {
              await onSubmit(values)
              close()
            } finally {
              setBusy(false)
            }
          }}
        />
        <AlertDialog onOpenChange={setAsking} open={asking}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
              <AlertDialogDescription>What you entered hasn’t been saved.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <Button onClick={close} variant="destructive">
                Discard
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DrawerContent>
    </Drawer>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Delete
 * -----------------------------------------------------------------------------------------------*/

export interface DeleteRecordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** What is deleted, such as "Lumen Health". */
  name: string
  /** What goes with it, such as "Its 4 deals and 12 notes are deleted too." */
  description?: string
  /** Asks people to type the name first. For records that take a lot with them. */
  typeToConfirm?: boolean
  onDelete: () => void | Promise<unknown>
}

export function DeleteRecordDialog({
  open,
  onOpenChange,
  name,
  description = "This can’t be undone.",
  typeToConfirm = false,
  onDelete,
}: DeleteRecordDialogProps) {
  const id = React.useId()
  // Keeps the name in place while the dialog animates out.
  const [shown, setShown] = React.useState(name)
  if (open && name !== shown) setShown(name)
  const [typed, setTyped] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const ready = !typeToConfirm || typed.trim() === name.trim()
  const close = () => {
    setTyped("")
    setError(null)
    onOpenChange(false)
  }
  const submit = async () => {
    if (!ready || busy) return
    setBusy(true)
    setError(null)
    try {
      await onDelete()
      close()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(false)
    }
  }
  return (
    <AlertDialog
      data-bcn="record-form"
      onOpenChange={(next) => !next && !busy && close()}
      open={open}
    >
      <AlertDialogContent>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            void submit()
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {shown}?</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          {typeToConfirm ? (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm/5" htmlFor={id}>
                Type <span className="font-semibold">{shown}</span> to confirm
              </label>
              <Input
                autoCapitalize="off"
                autoComplete="off"
                id={id}
                onChange={(event) => setTyped(event.target.value)}
                spellCheck={false}
                value={typed}
              />
            </div>
          ) : null}
          {error ? (
            <p className="text-sm/5 text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <Button disabled={!ready} loading={busy} type="submit" variant="destructive">
              Delete
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Optimistic list
 * -----------------------------------------------------------------------------------------------*/

type Pending<TRecord> =
  | { key: number; kind: "save"; record: TRecord }
  | { key: number; kind: "remove"; id: string }

/**
 * Your records with unsaved changes already applied. Pass the promise of the
 * request; the change is dropped when it settles, so have `records` updated by
 * then (or it goes back to how it was, which is what you want after an error).
 *
 *   const { items, isPending, save, remove } = useOptimisticRecords(contacts)
 *   save(contact, () => api.update(contact)).catch((error) => toast(error.message))
 */
export function useOptimisticRecords<TRecord extends { id: string }>(records: TRecord[]) {
  const [pending, setPending] = React.useState<Pending<TRecord>[]>([])
  const nextKey = React.useRef(0)

  const track = async <T,>(entry: Pending<TRecord>, request: () => Promise<T>) => {
    setPending((current) => [...current, entry])
    try {
      return await request()
    } finally {
      setPending((current) => current.filter((item) => item.key !== entry.key))
    }
  }

  const items = pending.reduce((list, entry) => {
    if (entry.kind === "remove") return list.filter((item) => item.id !== entry.id)
    return list.some((item) => item.id === entry.record.id)
      ? list.map((item) => (item.id === entry.record.id ? entry.record : item))
      : [entry.record, ...list]
  }, records)
  const saving = new Set(pending.flatMap((entry) => (entry.kind === "save" ? entry.record.id : [])))

  return {
    items,
    isPending: (id: string) => saving.has(id),
    /** Adds the record, or replaces the one with the same id. */
    save: <T,>(record: TRecord, request: () => Promise<T>) =>
      track({ key: nextKey.current++, kind: "save", record }, request),
    remove: <T,>(id: string, request: () => Promise<T>) =>
      track({ key: nextKey.current++, kind: "remove", id }, request),
  }
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function startValues(fields: RecordFormField[], values?: Partial<RecordFormValues>) {
  return Object.fromEntries(
    fields.map((field) => [
      field.name,
      values?.[field.name] ?? (field.type === "switch" ? false : ""),
    ])
  ) as RecordFormValues
}

function trimmed(values: RecordFormValues) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ])
  ) as RecordFormValues
}

function check(field: RecordFormField, values: RecordFormValues) {
  const value = values[field.name]
  if (typeof value === "string") {
    const text = value.trim()
    if (!text) return field.required ? requiredMessage(field) : undefined
    if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
      return "Enter an email address like name@example.com."
    if (field.type === "url" && !isWebAddress(text))
      return "Enter a web address like https://example.com."
    if (field.type === "number" && !Number.isFinite(Number(text)))
      return "Enter a number, using digits and a point for decimals."
  }
  return field.validate?.(typeof value === "string" ? value.trim() : value, values)
}

function requiredMessage(field: RecordFormField) {
  const choose = field.type === "select" || field.type === "date"
  return `${choose ? "Choose" : "Enter"} the ${field.label.toLowerCase()}.`
}

function isWebAddress(text: string) {
  try {
    return /^https?:$/.test(new URL(text).protocol)
  } catch {
    return false
  }
}

/** Calendar days stay strings, so a time zone can't shift them. */
function toDay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function fromDay(day: string) {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}
