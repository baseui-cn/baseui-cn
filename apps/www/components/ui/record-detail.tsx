/*! @license MIT | baseui-cn/record-detail | https://baseui-cn.com */
"use client"

/**
 * Record Detail: the page behind one deal, customer, order or project. A header
 * with key facts and actions, a stage tracker, tabs, details people can edit in
 * place, an activity timeline with a composer, and related records.
 *
 *   <RecordDetail
 *     title="Annual renewal"
 *     facts={[{ label: "Value", value: "$24,000" }]}
 *     aside={<RecordFields title="Details" fields={fields} onSave={save} />}
 *     tabs={[{ id: "activity", label: "Activity", content: <RecordTimeline entries={entries} /> }]}
 *   />
 *
 * Every part also works on its own: `RecordStages`, `RecordFields`,
 * `RecordTimeline` and `RelatedRecords`.
 */

import * as React from "react"
import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  EllipsisIcon,
  PencilIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/* -------------------------------------------------------------------------------------------------
 * Page
 * -----------------------------------------------------------------------------------------------*/

export interface RecordDetailProps extends Omit<React.ComponentProps<"article">, "title"> {
  title: string
  /** Shown before the title: a logo, an avatar or an icon. */
  media?: React.ReactNode
  /** Beside the title, such as a status badge. */
  badge?: React.ReactNode
  back?: { label: string; href: string }
  facts?: { label: string; value: React.ReactNode; icon?: React.ReactNode }[]
  /** The one or two things people do most. */
  actions?: React.ReactNode
  /** Everything else, behind the menu button. */
  menu?: { label: string; icon?: React.ReactNode; destructive?: boolean; onSelect: () => void }[]
  /** Full width, under the header. Suits `RecordStages` or a notice. */
  banner?: React.ReactNode
  tabs: { id: string; label: string; count?: number; content: React.ReactNode }[]
  /** Controls the open tab, for example from the URL. */
  tab?: string
  onTabChange?: (tab: string) => void
  /** Beside the tabs on wide screens, above them on narrow ones. */
  aside?: React.ReactNode
}

export function RecordDetail({
  title,
  media,
  badge,
  back,
  facts = [],
  actions,
  menu = [],
  banner,
  tabs,
  tab,
  onTabChange,
  aside,
  className,
  ...props
}: RecordDetailProps) {
  const id = React.useId()
  return (
    <article
      aria-labelledby={`${id}-title`}
      className={cn("@container flex w-full min-w-0 flex-col gap-6", className)}
      data-bcn="record-detail"
      data-slot="record-detail"
      {...props}
    >
      <header className="flex flex-col gap-4">
        {back ? (
          <a
            className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm/5 text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11 [@media(hover:hover)]:hover:text-foreground"
            href={back.href}
          >
            <ArrowLeftIcon aria-hidden className="size-4 rtl:rotate-180" />
            {back.label}
          </a>
        ) : null}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {media}
            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
              <h1 className="min-w-0 text-xl/7 font-semibold wrap-anywhere" id={`${id}-title`}>
                {title}
              </h1>
              {badge}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {menu.length ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button aria-label="More actions" size="icon" variant="outline" />}
                >
                  <EllipsisIcon aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {menu.map((item) => (
                    <DropdownMenuItem
                      key={item.label}
                      onClick={item.onSelect}
                      variant={item.destructive ? "destructive" : "default"}
                    >
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
        {facts.length ? (
          <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm/5">
            {facts.map((fact) => (
              <div className="min-w-0" key={fact.label}>
                <dt className="flex items-center gap-1.5 text-xs/4.5 text-muted-foreground [&_svg]:size-3.5">
                  {fact.icon}
                  {fact.label}
                </dt>
                <dd className="mt-0.5 font-medium tabular-nums">{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>
      {banner}
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-6",
          aside && "@4xl:grid-cols-[minmax(0,1fr)_22rem]"
        )}
      >
        {aside ? <div className="flex min-w-0 flex-col gap-4 @4xl:order-last">{aside}</div> : null}
        <Tabs
          className="gap-5"
          defaultValue={tab === undefined ? tabs[0]?.id : undefined}
          onValueChange={(next) => onTabChange?.(String(next))}
          value={tab}
        >
          <div className="overflow-x-auto border-b border-border">
            <TabsList variant="underline">
              {tabs.map((item) => (
                <TabsTab className="grow-0" key={item.id} value={item.id}>
                  {item.label}
                  {item.count === undefined ? null : (
                    <span className="text-xs/4 text-muted-foreground tabular-nums">
                      {item.count}
                    </span>
                  )}
                </TabsTab>
              ))}
            </TabsList>
          </div>
          {tabs.map((item) => (
            <TabsPanel key={item.id} value={item.id}>
              {item.content}
            </TabsPanel>
          ))}
        </Tabs>
      </div>
    </article>
  )
}

/** The bordered box the aside is made of. */
export function RecordCard({
  title,
  action,
  children,
  className,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const id = React.useId()
  return (
    <section
      data-bcn="record-detail"
      aria-labelledby={id}
      className={cn("rounded-lg border border-border bg-card text-card-foreground", className)}
    >
      <div className="flex min-h-12 items-center justify-between gap-2 px-4 pt-1">
        <h2 className="text-sm/5 font-semibold" id={id}>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Stages
 * -----------------------------------------------------------------------------------------------*/

export interface RecordStagesProps {
  stages: { id: string; name: string; hint?: string }[]
  current: string
  /** Leave out to show the stages without letting people change them. */
  onChange?: (stageId: string) => void | Promise<unknown>
  label?: string
}

export function RecordStages({ stages, current, onChange, label = "Stage" }: RecordStagesProps) {
  const [moving, setMoving] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  // Shows the new stage at once, and falls back to `current` if the change fails.
  const shown = moving ?? current
  const index = stages.findIndex((stage) => stage.id === shown)

  const move = async (stageId: string) => {
    if (moving || stageId === current) return
    setMoving(stageId)
    setError(null)
    try {
      await onChange?.(stageId)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setMoving(null)
    }
  }

  return (
    <div data-bcn="record-detail" aria-busy={moving !== null} className="flex flex-col gap-2">
      <ol aria-label={label} className="flex gap-1.5 overflow-x-auto p-1 -m-1">
        {stages.map((stage, position) => {
          const state = position < index ? "done" : position === index ? "current" : "next"
          const className = cn(
            "flex w-full flex-col items-start gap-1 rounded-b-md border-t-3 pt-2 pb-1 text-start text-sm/5",
            state === "next" ? "border-border text-muted-foreground" : "border-primary"
          )
          const content = (
            <>
              <span
                className={cn("flex items-center gap-1.5", state === "current" && "font-semibold")}
              >
                {state === "done" ? (
                  <CheckIcon aria-hidden className="size-3.5 shrink-0 text-primary" />
                ) : null}
                {stage.name}
                {state === "done" ? <span className="sr-only">(done)</span> : null}
              </span>
              {stage.hint ? (
                <span className="text-xs/4 text-muted-foreground">{stage.hint}</span>
              ) : null}
            </>
          )
          return (
            <li
              aria-current={state === "current" ? "step" : undefined}
              className="min-w-28 flex-1"
              key={stage.id}
            >
              {onChange ? (
                <button
                  className={cn(
                    className,
                    "h-full cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-ring [@media(hover:hover)]:hover:bg-muted"
                  )}
                  onClick={() => void move(stage.id)}
                  type="button"
                >
                  {content}
                </button>
              ) : (
                <div className={className}>{content}</div>
              )}
            </li>
          )
        })}
      </ol>
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Fields
 * -----------------------------------------------------------------------------------------------*/

export interface RecordField {
  id: string
  label: string
  value: string
  /** What to show instead of the plain value, such as a link or a badge. */
  display?: React.ReactNode
  type?: "text" | "email" | "tel" | "number" | "date" | "select"
  options?: { value: string; label: string }[]
  /** Adds a copy button. For emails, phone numbers and ids. */
  copyable?: boolean
  readOnly?: boolean
  required?: boolean
}

export interface RecordFieldsProps {
  title?: string
  fields: RecordField[]
  /** Turns on editing in place. If the promise rejects, the field stays open with the error. */
  onSave?: (fieldId: string, value: string) => void | Promise<unknown>
}

export function RecordFields({ title = "Details", fields, onSave }: RecordFieldsProps) {
  const [editing, setEditing] = React.useState<string | null>(null)
  const list = React.useRef<HTMLDListElement>(null)
  const close = (fieldId: string) => {
    setEditing(null)
    // Back to the pencil that opened the field, which is on the page again after this render.
    requestAnimationFrame(() =>
      list.current?.querySelector<HTMLElement>(`[data-edit="${fieldId}"]`)?.focus()
    )
  }
  return (
    <RecordCard data-bcn="record-detail" title={title}>
      <dl className="flex flex-col px-4 pb-3 text-sm/5" ref={list}>
        {fields.map((field) => (
          <div className="group/field flex min-h-10 items-center gap-2 py-1" key={field.id}>
            <dt className="w-20 shrink-0 text-muted-foreground">{field.label}</dt>
            <dd className="flex min-w-0 flex-1 items-center gap-1">
              {editing === field.id && onSave ? (
                <FieldEditor
                  field={field}
                  onClose={() => close(field.id)}
                  onSave={(value) => onSave(field.id, value)}
                />
              ) : (
                <>
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {field.value ? (
                      (field.display ??
                      field.options?.find((option) => option.value === field.value)?.label ??
                      breakable(field.value))
                    ) : (
                      <span className="text-muted-foreground">Not set</span>
                    )}
                  </span>
                  {field.copyable && field.value ? <CopyButton field={field} /> : null}
                  {onSave && !field.readOnly ? (
                    <Button
                      aria-label={`Edit ${field.label.toLowerCase()}`}
                      className={quietButton}
                      data-edit={field.id}
                      onClick={() => setEditing(field.id)}
                      size="icon-xs"
                      variant="ghost"
                    >
                      <PencilIcon aria-hidden className="size-3.5" />
                    </Button>
                  ) : null}
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </RecordCard>
  )
}

/** Lets a long address wrap at the @ instead of in the middle of a word. */
function breakable(value: string) {
  const [start, ...rest] = value.split("@")
  if (!rest.length) return value
  return (
    <>
      {start}
      <wbr />@{rest.join("@")}
    </>
  )
}

/** Out of the way until the row is pointed at or focused; always there on touch screens. */
const quietButton =
  "text-muted-foreground [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/field:opacity-100 [@media(hover:hover)]:group-hover/field:opacity-100"

function CopyButton({ field }: { field: RecordField }) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <Button
        aria-label={`Copy ${field.label.toLowerCase()}`}
        className={quietButton}
        onClick={() => {
          navigator.clipboard.writeText(field.value).then(
            () => {
              setCopied(true)
              clearTimeout(timer.current)
              timer.current = setTimeout(() => setCopied(false), 1500)
            },
            () => {}
          )
        }}
        size="icon-xs"
        variant="ghost"
      >
        {copied ? (
          <CheckIcon aria-hidden className="size-3.5" />
        ) : (
          <CopyIcon aria-hidden className="size-3.5" />
        )}
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  )
}

interface FieldEditorProps {
  field: RecordField
  onSave: (value: string) => void | Promise<unknown>
  onClose: () => void
}

function FieldEditor({ field, onSave, onClose }: FieldEditorProps) {
  const id = React.useId()
  const [value, setValue] = React.useState(field.value)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const save = async (next: string) => {
    const text = next.trim()
    if (text === field.value) return onClose()
    if (field.required && !text) return setError(`Enter the ${field.label.toLowerCase()}.`)
    setBusy(true)
    setError(null)
    try {
      await onSave(text)
      onClose()
    } catch (cause) {
      setError(messageOf(cause))
      setBusy(false)
    }
  }
  const shared = {
    "aria-label": field.label,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    autoFocus: true,
  }
  return (
    <form
      data-bcn="record-detail"
      className="flex w-full min-w-0 flex-col gap-1.5 py-1"
      noValidate
      onKeyDown={(event) => {
        if (event.key !== "Escape" || busy) return
        event.stopPropagation()
        onClose()
      }}
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!busy) void save(value)
      }}
    >
      {field.type === "select" ? (
        <Select
          disabled={busy}
          items={field.options ?? []}
          onValueChange={(next) => setValue(next ?? "")}
          value={value || null}
        >
          <SelectTrigger {...shared} className="w-full" size="sm">
            <SelectValue placeholder="Choose one" />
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
          {...shared}
          disabled={busy}
          onChange={(event) => setValue(event.target.value)}
          type={field.type ?? "text"}
          value={value}
        />
      )}
      {error ? (
        <p className="text-xs/4.5 text-destructive" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex justify-end gap-1.5">
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button loading={busy} size="sm" type="submit">
          Save
        </Button>
      </div>
    </form>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Timeline
 * -----------------------------------------------------------------------------------------------*/

export interface RecordTimelineEntry {
  id: string
  /** The id of one of `kinds`. */
  kind: string
  at: Date | number | string
  actor: { name: string; image?: string }
  /** Written to follow the actor's name: "called Dana Reyes". */
  action: string
  /** The note, the call summary or the start of the email. */
  body?: React.ReactNode
}

export interface RecordTimelineKind {
  id: string
  label: string
  icon: React.ReactNode
  /** Lets people add one from the composer, with this placeholder. */
  compose?: string
}

export interface RecordTimelineProps {
  entries: RecordTimelineEntry[]
  kinds: RecordTimelineKind[]
  /** Shows the composer. The text stays if the promise rejects. */
  onAdd?: (entry: { kind: string; body: string }) => void | Promise<unknown>
  /** Shows "Show earlier". Return a promise to show progress. */
  onLoadMore?: () => void | Promise<unknown>
  locale?: string
  /** IANA name such as "Europe/Berlin". Defaults to the reader's own time zone. */
  timeZone?: string
}

export function RecordTimeline({
  entries,
  kinds,
  onAdd,
  onLoadMore,
  locale = "en-US",
  timeZone: timeZoneProp,
}: RecordTimelineProps) {
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  // The server doesn't know the reader's clock, so "Today" and local times appear after hydration.
  const now = React.useSyncExternalStore(subscribeToMinutes, currentMinute, () => null)
  const readerZone = React.useSyncExternalStore(subscribeToNothing, localTimeZone, () => "UTC")
  const timeZone = timeZoneProp ?? readerZone
  const format = React.useMemo(() => createFormat(locale, timeZone), [locale, timeZone])

  const sorted = entries
    .map((entry) => ({ ...entry, at: new Date(entry.at).getTime() }))
    .sort((a, b) => b.at - a.at)
  const days: { day: string; entries: typeof sorted }[] = []
  for (const entry of sorted) {
    const day = format.day(entry.at, now)
    const group = days.at(-1)
    if (group?.day === day) group.entries.push(entry)
    else days.push({ day, entries: [entry] })
  }

  const loadMore = async () => {
    setLoading(true)
    setError(null)
    try {
      await onLoadMore?.()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div data-bcn="record-detail" className="flex flex-col gap-6">
      {onAdd ? (
        <Composer kinds={kinds.filter((kind) => kind.compose !== undefined)} onAdd={onAdd} />
      ) : null}
      {days.length === 0 ? (
        <p className="py-8 text-center text-sm/5 text-muted-foreground">
          Nothing has happened yet.
        </p>
      ) : null}
      {days.map((group) => (
        <section className="flex flex-col gap-3" key={group.day}>
          <h3 className="text-xs/4.5 font-medium text-muted-foreground">{group.day}</h3>
          <ol className="flex flex-col">
            {group.entries.map((entry) => {
              const kind = kinds.find((item) => item.id === entry.kind)
              return (
                <li
                  className="relative flex gap-3 pb-5 last:pb-0 before:absolute before:start-3.5 before:top-8 before:bottom-1 before:w-px before:bg-border last:before:hidden"
                  key={entry.id}
                >
                  <span
                    aria-hidden
                    className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground [&_svg]:size-3.5"
                  >
                    {kind?.icon}
                  </span>
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm/5">
                      <p className="min-w-0 wrap-anywhere">
                        <span className="font-medium">{entry.actor.name}</span> {entry.action}
                      </p>
                      <time
                        className="shrink-0 text-xs/4.5 text-muted-foreground"
                        dateTime={new Date(entry.at).toISOString()}
                        title={format.full(entry.at)}
                      >
                        {format.time(entry.at)}
                      </time>
                    </div>
                    {entry.body ? (
                      <div className="mt-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm/5.5 wrap-anywhere whitespace-pre-line text-card-foreground">
                        {entry.body}
                      </div>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {onLoadMore ? (
        <Button
          className="self-center"
          loading={loading}
          onClick={() => void loadMore()}
          variant="outline"
        >
          Show earlier
        </Button>
      ) : null}
    </div>
  )
}

interface ComposerProps {
  kinds: RecordTimelineKind[]
  onAdd: NonNullable<RecordTimelineProps["onAdd"]>
}

function Composer({ kinds, onAdd }: ComposerProps) {
  const [kindId, setKindId] = React.useState(kinds[0]?.id)
  const [body, setBody] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const kind = kinds.find((item) => item.id === kindId) ?? kinds[0]
  if (!kind) return null

  const submit = async () => {
    if (busy) return
    if (!body.trim()) return input.current?.focus()
    setBusy(true)
    setError(null)
    try {
      await onAdd({ kind: kind.id, body: body.trim() })
      setBody("")
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      data-bcn="record-detail"
      className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void submit()
      }}
    >
      {kinds.length > 1 ? (
        <ToggleGroup
          aria-label="What to add"
          className="flex-wrap"
          onValueChange={(next: string[]) => next[0] && setKindId(next[0])}
          size="sm"
          value={[kind.id]}
        >
          {kinds.map((item) => (
            <ToggleGroupItem key={item.id} value={item.id}>
              {item.icon}
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
      <Textarea
        aria-label={kind.label}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void submit()
        }}
        placeholder={kind.compose}
        readOnly={busy}
        ref={input}
        rows={2}
        value={body}
      />
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button className="self-end" loading={busy} size="sm" type="submit">
        Add {kind.label.toLowerCase()}
      </Button>
    </form>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Related records
 * -----------------------------------------------------------------------------------------------*/

export interface RelatedRecord {
  id: string
  name: string
  href: string
  description?: string
  image?: string
  /** At the end of the row, such as a badge or an amount. */
  meta?: React.ReactNode
}

export interface RelatedRecordsProps {
  title: string
  records: RelatedRecord[]
  /** Such as an "Add person" button. */
  action?: React.ReactNode
  /** Said when there are none, such as "No people yet." */
  empty?: string
  /** How many show before "Show all". Defaults to 5. */
  limit?: number
  /** Initials or a photo before each name. For people and companies. */
  avatars?: boolean
}

export function RelatedRecords({
  title,
  records,
  action,
  empty = "None yet.",
  limit = 5,
  avatars = false,
}: RelatedRecordsProps) {
  const [all, setAll] = React.useState(false)
  const shown = all ? records : records.slice(0, limit)
  return (
    <RecordCard data-bcn="record-detail" action={action} title={title}>
      {records.length === 0 ? (
        <p className="px-4 pb-4 text-sm/5 text-muted-foreground">{empty}</p>
      ) : (
        <ul className="px-2 pb-2">
          {shown.map((record) => (
            <li key={record.id}>
              <a
                className="flex min-h-11 items-center gap-2.5 rounded-md px-2 py-1.5 text-sm/5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:bg-muted"
                href={record.href}
              >
                {avatars ? (
                  <span aria-hidden className="inline-flex">
                    <Avatar size="sm">
                      {record.image ? <AvatarImage alt="" src={record.image} /> : null}
                      <AvatarFallback>{initials(record.name)}</AvatarFallback>
                    </Avatar>
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{record.name}</span>
                  {record.description ? (
                    <span className="block truncate text-xs/4.5 text-muted-foreground">
                      {record.description}
                    </span>
                  ) : null}
                </span>
                {record.meta}
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground rtl:rotate-180"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
      {records.length > limit ? (
        <div className="border-t border-border p-2">
          <Button
            aria-expanded={all}
            className="w-full"
            onClick={() => setAll(!all)}
            size="sm"
            variant="ghost"
          >
            {all ? "Show fewer" : `Show all ${records.length}`}
          </Button>
        </div>
      ) : null}
    </RecordCard>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

const MINUTE = 60_000
const DAY = 86_400_000

function subscribeToMinutes(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE)
  return () => clearInterval(timer)
}
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE
const subscribeToNothing = () => () => {}
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

function createFormat(locale: string, timeZone: string) {
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" })
  const full = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "short" })
  const long = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "long" })
  return {
    time: (at: number) => clock.format(at),
    full: (at: number) => full.format(at),
    day: (at: number, now: number | null) => {
      if (now !== null) {
        // Calendar days, so a daylight saving change doesn't shift "Yesterday".
        const ago = Date.parse(key.format(now)) - Date.parse(key.format(at))
        if (ago === 0) return "Today"
        if (ago === DAY) return "Yesterday"
      }
      return long.format(at)
    },
  }
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return [words[0], words.length > 1 ? words.at(-1) : ""]
    .map((word) => [...(word ?? "")][0] ?? "")
    .join("")
    .toUpperCase()
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}
