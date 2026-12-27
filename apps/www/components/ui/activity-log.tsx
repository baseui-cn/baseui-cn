/*! @license MIT | baseui-cn/activity-log | https://baseui-cn.com */
"use client"

/**
 * Activity Log: who did what, when, and exactly what changed. Search it, filter
 * by type, person and date, open an entry for its old and new values, and export
 * the result as CSV.
 *
 *   <ActivityLog events={events} categories={categories} />
 *   <ActivityLog events={events} categories={categories} variant="table" title="Audit log" />
 *
 * `variant="timeline"` suits a record or team feed, `variant="table"` an audit log.
 *
 * Filters run in the browser by default. For a long history, pass `onFiltersChange`,
 * query your server with the filters, and pass the matching `events` back.
 */

import * as React from "react"
import { ActivityIcon, ChevronDownIcon, DownloadIcon, SearchIcon, SearchXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface ActivityActor {
  name: string
  image?: string
  /** Shown instead of an avatar for things nobody did by hand, such as an automation. */
  icon?: React.ReactNode
}

export interface ActivityChange {
  field: string
  /** Leave out when the field was empty. */
  from?: string
  to?: string
}

export interface ActivityEvent {
  id: string
  /** When it happened: a Date, a timestamp or an ISO string with a time zone. */
  at: Date | number | string
  actor: ActivityActor
  /** What happened, written to follow the actor's name: "changed the plan of". */
  action: string
  /** What it happened to. */
  target?: { label: string; href?: string }
  /** The id of one of `categories`. */
  category: string
  /** Marks the entries worth noticing, such as deletions and access changes. */
  tone?: "default" | "success" | "warning" | "destructive"
  changes?: ActivityChange[]
  /** Extra facts, such as `{ "IP address": "203.0.113.24" }`. */
  details?: Record<string, string>
}

export interface ActivityCategory {
  id: string
  label: string
  /** Shown on the timeline. */
  icon?: React.ReactNode
}

export interface ActivityFilters {
  search: string
  /** A category id, or null for all. */
  category: string | null
  /** An actor's name, or null for everyone. */
  actor: string | null
  /** Days back from now, or null for all time. */
  days: number | null
}

export interface ActivityLogProps extends Omit<React.ComponentProps<"section">, "title"> {
  events: ActivityEvent[]
  categories: ActivityCategory[]
  variant?: "timeline" | "table"
  title?: string
  description?: string
  /** Names in the person filter. Defaults to everyone in `events`. */
  actors?: string[]
  defaultFilters?: Partial<ActivityFilters>
  /** Turns off filtering in the browser. Called on every change; typing waits 300 ms. */
  onFiltersChange?: (filters: ActivityFilters) => void
  /** Dims the list while filtered events load. */
  loading?: boolean
  /** Shows "Load more". Return a promise to show progress. */
  onLoadMore?: () => void | Promise<unknown>
  /** Replaces the built-in CSV of the events on screen. Use it to export every match from a server. */
  onExport?: (filters: ActivityFilters) => void | Promise<unknown>
  locale?: string
  /** IANA name such as "Europe/Berlin". Defaults to the reader's own time zone. */
  timeZone?: string
}

const NO_FILTERS: ActivityFilters = { search: "", category: null, actor: null, days: null }
const RANGES = [
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
]
const ALL = "all"
const MINUTE = 60_000
const DAY = 86_400_000

const subscribeToMinutes = (onChange: () => void) => {
  const timer = setInterval(onChange, MINUTE)
  return () => clearInterval(timer)
}
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE
const subscribeToNothing = () => () => {}
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

export function ActivityLog({
  events,
  categories,
  variant = "timeline",
  title = "Activity",
  description,
  actors,
  defaultFilters,
  onFiltersChange,
  loading = false,
  onLoadMore,
  onExport,
  locale = "en-US",
  timeZone: timeZoneProp,
  className,
  ...props
}: ActivityLogProps) {
  const id = React.useId()
  const [filters, setFilters] = React.useState({ ...NO_FILTERS, ...defaultFilters })
  const [busy, setBusy] = React.useState<"more" | "export" | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const searchTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(searchTimer.current), [])

  // The server doesn't know the reader's clock, so "Today" and local times appear after hydration.
  const now = React.useSyncExternalStore(subscribeToMinutes, currentMinute, () => null)
  const readerZone = React.useSyncExternalStore(subscribeToNothing, localTimeZone, () => "UTC")
  const timeZone = timeZoneProp ?? readerZone
  const format = React.useMemo(() => createFormat(locale, timeZone), [locale, timeZone])

  const update = (patch: Partial<ActivityFilters>) => {
    const next = { ...filters, ...patch }
    setFilters(next)
    clearTimeout(searchTimer.current)
    if (!onFiltersChange) return
    if ("search" in patch && patch.search) {
      searchTimer.current = setTimeout(() => onFiltersChange(next), 300)
    } else {
      onFiltersChange(next)
    }
  }

  const run = async (kind: "more" | "export", task: () => void | Promise<unknown>) => {
    setBusy(kind)
    setError(null)
    try {
      await task()
    } catch {
      setError(
        kind === "more" ? "Older activity didn't load. Try again." : "The export failed. Try again."
      )
    } finally {
      setBusy(null)
    }
  }

  const sorted = React.useMemo(() => [...events].sort((a, b) => time(b.at) - time(a.at)), [events])
  const shown = onFiltersChange ? sorted : sorted.filter((event) => matches(event, filters, now))
  const filtered =
    filters.search.trim() !== "" ||
    filters.category !== null ||
    filters.actor !== null ||
    filters.days !== null
  const people = actors ?? [...new Set(events.map((event) => event.actor.name))].sort()
  const categoryById = new Map(categories.map((category) => [category.id, category]))

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("@container flex w-full min-w-0 flex-col gap-4", className)}
      data-bcn="activity-log"
      data-slot="activity-log"
      {...props}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg/6 font-semibold" id={`${id}-title`}>
            {title}
          </h2>
          {description ? <p className="text-sm/5 text-muted-foreground">{description}</p> : null}
        </div>
        <Button
          disabled={shown.length === 0}
          loading={busy === "export"}
          onClick={() =>
            void run("export", () =>
              onExport ? onExport(filters) : downloadCsv(shown, categoryById, title)
            )
          }
          size="sm"
          variant="outline"
        >
          <DownloadIcon />
          Export CSV
        </Button>
      </header>

      <search
        aria-label={`Filter ${title.toLowerCase()}`}
        className="grid grid-cols-2 gap-2 @2xl:flex"
      >
        <InputGroup className="col-span-2 @2xl:w-64">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search"
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search"
            type="search"
            value={filters.search}
          />
        </InputGroup>
        <FilterSelect
          allLabel="All types"
          label="Type"
          onChange={(category) => update({ category })}
          options={categories.map((category) => ({ value: category.id, label: category.label }))}
          value={filters.category}
        />
        <FilterSelect
          allLabel="Everyone"
          label="Person"
          onChange={(actor) => update({ actor })}
          options={people.map((name) => ({ value: name, label: name }))}
          value={filters.actor}
        />
        <FilterSelect
          allLabel="All time"
          className="@max-2xl:col-span-2"
          label="Date"
          onChange={(days) => update({ days: days === null ? null : Number(days) })}
          options={RANGES}
          value={filters.days === null ? null : String(filters.days)}
        />
      </search>

      <p aria-live="polite" className="sr-only">
        {filtered && !loading
          ? `${shown.length} ${shown.length === 1 ? "entry matches" : "entries match"}`
          : ""}
      </p>
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div
        aria-busy={loading || undefined}
        className={cn(
          "transition-opacity duration-160 motion-reduce:transition-none",
          loading && "opacity-60"
        )}
      >
        {shown.length === 0 ? (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-border px-6 py-12 text-center">
            {filtered ? (
              <SearchXIcon aria-hidden className="mb-1 size-5 text-muted-foreground" />
            ) : (
              <ActivityIcon aria-hidden className="mb-1 size-5 text-muted-foreground" />
            )}
            <p className="text-sm/5 font-medium">
              {filtered ? "Nothing matches these filters" : "Nothing has happened yet"}
            </p>
            {filtered ? (
              <Button
                className="mt-2"
                onClick={() => update(NO_FILTERS)}
                size="sm"
                variant="outline"
              >
                Clear filters
              </Button>
            ) : (
              <p className="max-w-xs text-sm/5 text-muted-foreground">
                Changes show up here as people make them.
              </p>
            )}
          </div>
        ) : variant === "table" ? (
          <ActivityTable
            categories={categoryById}
            events={shown}
            format={format}
            now={now}
            title={title}
          />
        ) : (
          <ActivityTimeline categories={categoryById} events={shown} format={format} now={now} />
        )}
      </div>

      {onLoadMore && shown.length ? (
        <Button
          className="self-center"
          loading={busy === "more"}
          onClick={() => void run("more", onLoadMore)}
          variant="outline"
        >
          Load more
        </Button>
      ) : null}
    </section>
  )
}

interface FilterSelectProps {
  label: string
  allLabel: string
  value: string | null
  options: { value: string; label: string }[]
  onChange: (value: string | null) => void
  className?: string
}

function FilterSelect({ label, allLabel, value, options, onChange, className }: FilterSelectProps) {
  const items = [{ value: ALL, label: allLabel }, ...options]
  return (
    <Select
      data-bcn="activity-log"
      items={items}
      onValueChange={(next) => onChange(next === ALL ? null : next)}
      value={value ?? ALL}
    >
      <SelectTrigger aria-label={label} className={cn("w-full @2xl:w-40", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Layouts
 * -----------------------------------------------------------------------------------------------*/

interface LayoutProps {
  events: ActivityEvent[]
  categories: Map<string, ActivityCategory>
  format: ReturnType<typeof createFormat>
  now: number | null
}

const toneClass = {
  default: "bg-secondary text-secondary-foreground",
  success: "bg-success/12 text-success",
  warning: "bg-warning/12 text-warning",
  destructive: "bg-destructive/12 text-destructive",
}

function ActivityTimeline({ events, categories, format, now }: LayoutProps) {
  const days: { key: string; events: ActivityEvent[] }[] = []
  for (const event of events) {
    const key = format.dayKey(time(event.at))
    const last = days[days.length - 1]
    if (last?.key === key) last.events.push(event)
    else days.push({ key, events: [event] })
  }
  return (
    <div data-bcn="activity-log" className="flex flex-col gap-6">
      {days.map((day) => (
        <section key={day.key}>
          <h3 className="mb-3 text-xs/4 font-medium text-muted-foreground">
            {format.day(time(day.events[0].at), now)}
          </h3>
          <ol className="flex flex-col">
            {day.events.map((event) => (
              <li
                className="relative flex gap-3 pb-5 before:absolute before:start-4 before:top-9 before:bottom-1 before:w-px before:bg-border last:pb-0 last:before:hidden"
                key={event.id}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
                    toneClass[event.tone ?? "default"]
                  )}
                >
                  {categories.get(event.category)?.icon ?? <ActivityIcon />}
                </span>
                <TimelineEntry event={event} format={format} />
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function TimelineEntry({ event, format }: { event: ActivityEvent; format: LayoutProps["format"] }) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  return (
    <div data-bcn="activity-log" className="min-w-0 flex-1 pt-1.5">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm/5 wrap-anywhere">
          <Sentence event={event} />
        </p>
        <time
          className="shrink-0 text-xs/5 text-muted-foreground tabular-nums"
          dateTime={new Date(event.at).toISOString()}
          title={format.full(time(event.at))}
        >
          {format.time(time(event.at))}
        </time>
      </div>
      {hasDetails(event) ? (
        <>
          <button
            aria-controls={open ? id : undefined}
            aria-expanded={open}
            className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-sm text-xs/4 text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:-inset-3 [@media(hover:hover)]:hover:text-foreground"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {detailsLabel(event)}
            <ChevronDownIcon
              aria-hidden
              className={cn(
                "size-3.5 transition-transform duration-160 motion-reduce:transition-none",
                open && "rotate-180"
              )}
            />
          </button>
          {open ? (
            <div className="mt-2 rounded-lg border border-border bg-card p-3" id={id}>
              <EventDetails event={event} />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

function ActivityTable({
  events,
  categories,
  format,
  now,
  title,
}: LayoutProps & { title: string }) {
  const headClass = "h-10 px-4 text-start text-xs/4 font-medium text-muted-foreground"
  return (
    <div
      data-bcn="activity-log"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <table className="w-full table-fixed text-sm/5">
        <caption className="sr-only">{title}, newest first</caption>
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className={headClass} scope="col">
              Event
            </th>
            <th className={cn(headClass, "hidden w-52 @3xl:table-cell")} scope="col">
              Type
            </th>
            <th className={cn(headClass, "w-24 px-0 @xl:w-44 @xl:px-4")} scope="col">
              When
            </th>
            <th className="w-12" scope="col">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {events.map((event) => (
            <ActivityRow
              category={categories.get(event.category)?.label ?? event.category}
              event={event}
              format={format}
              key={event.id}
              now={now}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface ActivityRowProps extends Pick<LayoutProps, "format" | "now"> {
  event: ActivityEvent
  category: string
}

function ActivityRow({ event, category, format, now }: ActivityRowProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const at = time(event.at)
  return (
    <>
      <tr>
        <td className="px-4 py-3 align-top">
          <div className="flex min-w-0 items-start gap-3">
            <ActorMark actor={event.actor} className="@max-md:hidden" />
            <p className="min-w-0 pt-0.5 wrap-anywhere">
              <Sentence event={event} />
            </p>
          </div>
        </td>
        <td className="hidden px-4 py-3.5 align-top text-muted-foreground @3xl:table-cell">
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                {
                  default: "bg-muted-foreground",
                  success: "bg-success",
                  warning: "bg-warning",
                  destructive: "bg-destructive",
                }[event.tone ?? "default"]
              )}
            />
            {category}
          </span>
        </td>
        <td className="py-3.5 align-top text-muted-foreground tabular-nums @xl:px-4">
          <time
            className="flex flex-col @xl:block"
            dateTime={new Date(at).toISOString()}
            title={format.full(at)}
          >
            <span>{format.day(at, now, true)}</span>
            <span className="hidden @xl:inline">, </span>
            <span>{format.time(at)}</span>
          </time>
        </td>
        <td className="py-2 pe-2 text-end align-top">
          {hasDetails(event) ? (
            <Button
              aria-controls={open ? id : undefined}
              aria-expanded={open}
              aria-label={`Details: ${event.actor.name} ${event.action} ${event.target?.label ?? ""}`}
              onClick={() => setOpen((value) => !value)}
              size="icon-sm"
              variant="ghost"
            >
              <ChevronDownIcon
                className={cn(
                  "transition-transform duration-160 motion-reduce:transition-none",
                  open && "rotate-180"
                )}
              />
            </Button>
          ) : null}
        </td>
      </tr>
      {open ? (
        <tr className="border-t-0! bg-muted/40" id={id}>
          <td className="px-4 py-3 @md:ps-15" colSpan={3}>
            <EventDetails event={event} />
          </td>
          {/* The Type column. Spanning it while it is hidden would add an empty column. */}
          <td className="hidden @3xl:table-cell" />
        </tr>
      ) : null}
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * One event
 * -----------------------------------------------------------------------------------------------*/

function Sentence({ event }: { event: ActivityEvent }) {
  const { actor, action, target } = event
  return (
    <>
      <span className="font-medium">{actor.name}</span>{" "}
      <span className="text-muted-foreground">{action}</span>
      {target ? (
        <>
          {" "}
          {target.href ? (
            <a
              className="rounded-sm font-medium underline decoration-border underline-offset-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:decoration-current"
              href={target.href}
            >
              {target.label}
            </a>
          ) : (
            <span className="font-medium">{target.label}</span>
          )}
        </>
      ) : null}
    </>
  )
}

function ActorMark({ actor, className }: { actor: ActivityActor; className?: string }) {
  const words = actor.name.trim().split(/\s+/)
  const initials = `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`
  return (
    <span data-bcn="activity-log" aria-hidden className={cn("inline-flex", className)}>
      <Avatar className="[&_svg]:size-3.5" size="xs">
        {actor.image ? <AvatarImage alt="" src={actor.image} /> : null}
        <AvatarFallback>{actor.icon ?? initials.toUpperCase()}</AvatarFallback>
      </Avatar>
    </span>
  )
}

function EventDetails({ event }: { event: ActivityEvent }) {
  const details = Object.entries(event.details ?? {})
  return (
    <div data-bcn="activity-log" className="flex flex-col gap-3 text-[0.8125rem]/5">
      {event.changes?.length ? (
        <dl className="flex flex-col gap-2">
          {event.changes.map((change) => (
            <div
              className="grid gap-x-4 @md:grid-cols-[minmax(0,9rem)_minmax(0,1fr)]"
              key={change.field}
            >
              <dt className="text-muted-foreground wrap-anywhere">{change.field}</dt>
              <dd className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere">
                <span className="sr-only">Changed from</span>
                {change.from ? (
                  <del className="min-w-0 text-muted-foreground">{change.from}</del>
                ) : (
                  <span className="text-muted-foreground">Empty</span>
                )}
                <span aria-hidden className="text-muted-foreground">
                  →
                </span>
                <span className="sr-only">to</span>
                {change.to ? (
                  <ins className="min-w-0 font-medium no-underline">{change.to}</ins>
                ) : (
                  <span className="text-muted-foreground">Empty</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {details.length ? (
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs/4">
          {details.map(([label, value]) => (
            <div className="flex min-w-0 gap-1.5" key={label}>
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

function hasDetails(event: ActivityEvent) {
  return Boolean(event.changes?.length || Object.keys(event.details ?? {}).length)
}

function detailsLabel(event: ActivityEvent) {
  const count = event.changes?.length ?? 0
  return count ? `${count} ${count === 1 ? "change" : "changes"}` : "Details"
}

/* -------------------------------------------------------------------------------------------------
 * Filtering, dates and export
 * -----------------------------------------------------------------------------------------------*/

function time(at: ActivityEvent["at"]) {
  return new Date(at).getTime()
}

function matches(event: ActivityEvent, filters: ActivityFilters, now: number | null) {
  if (filters.category !== null && event.category !== filters.category) return false
  if (filters.actor !== null && event.actor.name !== filters.actor) return false
  if (filters.days !== null && now !== null && time(event.at) < now - filters.days * DAY)
    return false
  const query = filters.search.trim().toLowerCase()
  if (!query) return true
  const changes = event.changes?.flatMap((change) => [change.field, change.from, change.to]) ?? []
  return [
    `${event.actor.name} ${event.action} ${event.target?.label ?? ""}`,
    ...changes,
    ...Object.values(event.details ?? {}),
  ].some((text) => text?.toLowerCase().includes(query))
}

function createFormat(locale: string, timeZone: string) {
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
  const clock = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit" })
  const full = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "long" })
  const short = new Intl.DateTimeFormat(locale, { timeZone, month: "short", day: "numeric" })
  const long = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
  })
  const dayKey = (at: number) => key.format(at)
  return {
    dayKey,
    time: (at: number) => clock.format(at),
    full: (at: number) => full.format(at),
    /** "Today", "Yesterday" or the date, with the year when it isn't this one. */
    day: (at: number, now: number | null, compact = false) => {
      const day = dayKey(at)
      if (now !== null) {
        const today = dayKey(now)
        if (day === today) return "Today"
        // Calendar days, so a daylight saving change doesn't shift "Yesterday".
        if (Date.parse(today) - Date.parse(day) === DAY) return "Yesterday"
        if (day.slice(0, 4) !== today.slice(0, 4)) {
          return `${(compact ? short : long).format(at)}, ${day.slice(0, 4)}`
        }
      }
      return (compact ? short : long).format(at)
    },
  }
}

/** Quotes a CSV cell, and stops spreadsheets from running text such as `=HYPERLINK(...)`. */
function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

function downloadCsv(
  events: ActivityEvent[],
  categories: Map<string, ActivityCategory>,
  title: string
) {
  const detailKeys = [...new Set(events.flatMap((event) => Object.keys(event.details ?? {})))]
  const rows = [
    ["Time (UTC)", "Person", "Action", "Target", "Type", "Changes", ...detailKeys],
    ...events.map((event) => [
      new Date(event.at).toISOString(),
      event.actor.name,
      event.action,
      event.target?.label ?? "",
      categories.get(event.category)?.label ?? event.category,
      (event.changes ?? [])
        .map((change) => `${change.field}: ${change.from ?? "empty"} -> ${change.to ?? "empty"}`)
        .join("; "),
      ...detailKeys.map((key) => event.details?.[key] ?? ""),
    ]),
  ]
  // The byte order mark makes Excel read the file as UTF-8.
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
