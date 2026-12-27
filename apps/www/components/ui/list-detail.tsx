/*! @license MIT | baseui-cn/list-detail | https://baseui-cn.com */
"use client"

/**
 * List and Detail: a list with a reading pane beside it, for inboxes, tickets,
 * orders and anything else people work through one by one. In a narrow space
 * the pane takes over and a Back button returns to the list.
 *
 *   <ListDetail
 *     items={tickets}
 *     getLabel={(ticket) => ticket.subject}
 *     renderItem={(ticket) => <ListDetailItem title={ticket.customer} description={ticket.subject} />}
 *     renderDetail={(ticket) => <Ticket ticket={ticket} />}
 *   />
 *
 * It is 44rem tall unless you say otherwise: pass `className="h-full"` to fill
 * the parent. To put the open item in the URL, control `selectedId` and
 * `onSelectedChange`; the browser's Back button then works too.
 *
 * `renderDetail` and `renderFooter` start fresh for each item, so keep anything
 * that must survive switching, such as a reply draft, in your own state.
 */

import * as React from "react"
import { ArrowLeftIcon, ChevronDownIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export interface ListDetailFilter<T> {
  id: string
  label: string
  match: (item: T) => boolean
  /** Show how many items match. */
  showCount?: boolean
}

export interface ListDetailProps<T extends { id: string }> extends Omit<
  React.ComponentProps<"section">,
  "children"
> {
  /** In the order to show them. Take an item out to remove it; the next one opens by itself. */
  items: T[]
  /** Short name of an item, for screen readers. */
  getLabel: (item: T) => string
  /** Content of a row. Rows are buttons, so leave out links and other controls. */
  renderItem: (item: T) => React.ReactNode
  renderDetail: (item: T) => React.ReactNode
  /** Buttons above the open item, such as Archive. */
  renderActions?: (item: T) => React.ReactNode
  /** Stays below the open item while it scrolls, such as a reply box. */
  renderFooter?: (item: T) => React.ReactNode
  /** The open item. `null` shows only the list. */
  selectedId?: string | null
  defaultSelectedId?: string | null
  onSelectedChange?: (id: string | null) => void
  /** Text the search box looks through. Leave out to hide the search box. */
  searchText?: (item: T) => string
  searchPlaceholder?: string
  /** The first one is on at the start. Opened items stay listed until the filter changes. */
  filters?: ListDetailFilter<T>[]
  /** Heading for a run of items, such as "Today". Items must already be in that order. */
  groupBy?: (item: T) => string
  /** Adds checkboxes. Gets the checked items and a function that unchecks them. */
  bulkActions?: (items: T[], clear: () => void) => React.ReactNode
  loading?: boolean
  /** Shows a "Load more" button. Return a promise to show progress. */
  onLoadMore?: () => void | Promise<unknown>
  /** Shown when there are no items at all. */
  empty?: React.ReactNode
  /** Shown in the pane when nothing is open. */
  placeholder?: React.ReactNode
  /** Names the list for screen readers, such as "Tickets". */
  listLabel?: string
  /** Width of the list in pixels, from 240 to 520. */
  defaultListWidth?: number
  /** Called after the list is resized, so you can remember the width. */
  onListWidthChange?: (width: number) => void
}

const MIN_WIDTH = 240
const MAX_WIDTH = 520
const clampWidth = (width: number) => Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)))

const isShown = (element: Element | null) => Boolean(element?.getClientRects().length)

export function ListDetail<T extends { id: string }>({
  items,
  getLabel,
  renderItem,
  renderDetail,
  renderActions,
  renderFooter,
  selectedId: selectedIdProp,
  defaultSelectedId = null,
  onSelectedChange,
  searchText,
  searchPlaceholder = "Search",
  filters,
  groupBy,
  bulkActions,
  loading = false,
  onLoadMore,
  empty = "Nothing here yet",
  placeholder = "Choose an item to see it here",
  listLabel = "Items",
  defaultListWidth = 352,
  onListWidthChange,
  className,
  style,
  ...props
}: ListDetailProps<T>) {
  const id = React.useId()
  const paneRef = React.useRef<HTMLDivElement>(null)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const rows = React.useRef(new Map<string, HTMLButtonElement>())
  const shiftHeld = React.useRef(false)
  const lastChecked = React.useRef<string | null>(null)

  const [ownSelectedId, setOwnSelectedId] = React.useState(defaultSelectedId)
  const selectedId = selectedIdProp === undefined ? ownSelectedId : selectedIdProp
  const [query, setQuery] = React.useState("")
  const [filterId, setFilterId] = React.useState(filters?.[0]?.id)
  // Opening an unread item marks it read, and it must not vanish from "Unread" at that moment.
  const [kept, setKept] = React.useState<ReadonlySet<string>>(new Set())
  const [checkedIds, setCheckedIds] = React.useState<ReadonlySet<string>>(new Set())
  const [focusedId, setFocusedId] = React.useState<string | null>(null)
  const [width, setWidth] = React.useState(() => clampWidth(defaultListWidth))

  const filter = filters?.find((item) => item.id === filterId)
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const visible = items.filter((item) => {
    if (filter && !filter.match(item) && !kept.has(item.id)) return false
    if (!words.length || !searchText) return true
    const text = searchText(item).toLowerCase()
    return words.every((word) => text.includes(word))
  })
  const selected = items.find((item) => item.id === selectedId)
  const position = visible.findIndex((item) => item.id === selectedId)
  // Only rows on screen count, so an action never touches something out of sight.
  const checked = visible.filter((item) => checkedIds.has(item.id))
  // One row is in the tab order; the arrow keys reach the others.
  const tabStop =
    visible.find((item) => item.id === focusedId)?.id ??
    (position >= 0 ? selectedId : visible[0]?.id)

  const select = (next: string | null) => {
    if (next !== null)
      setKept((current) => (current.has(next) ? current : new Set(current).add(next)))
    if (next === selectedId) return
    setOwnSelectedId(next)
    onSelectedChange?.(next)
  }

  const focusRow = (row: string | null | undefined) => {
    const node = row ? rows.current.get(row) : undefined
    if (node) node.focus()
    else (searchRef.current ?? rows.current.values().next().value)?.focus()
  }

  const open = (item: T) => {
    const split = isShown(paneRef.current)
    select(item.id)
    // The row is hidden now, so continue in the pane.
    if (!split) requestAnimationFrame(() => bodyRef.current?.focus())
  }

  const close = () => {
    const last = selectedId
    select(null)
    requestAnimationFrame(() => focusRow(last))
  }

  // When the open item is removed, move on to its neighbour, or back to the list when narrow.
  const order = React.useRef<string[]>([])
  React.useEffect(() => {
    const ids = visible.map((item) => item.id)
    const index = selectedId === null || selected ? -1 : order.current.indexOf(selectedId)
    if (index >= 0) {
      const remaining = new Set(ids)
      const next =
        order.current.slice(index + 1).find((item) => remaining.has(item)) ??
        order.current
          .slice(0, index)
          .reverse()
          .find((item) => remaining.has(item)) ??
        null
      // With nothing open, the pane only shows when there is room for both.
      select(isShown(paneRef.current) ? next : null)
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (!active || active === document.body) focusRow(next)
      })
    }
    order.current = ids
  })

  const check = (item: T, value: boolean) => {
    const from = visible.findIndex((entry) => entry.id === lastChecked.current)
    const to = visible.indexOf(item)
    const range =
      shiftHeld.current && from >= 0
        ? visible.slice(Math.min(from, to), Math.max(from, to) + 1)
        : [item]
    setCheckedIds((current) => {
      const next = new Set(current)
      for (const entry of range) {
        if (value) next.add(entry.id)
        else next.delete(entry.id)
      }
      return next
    })
    lastChecked.current = item.id
  }
  const clearChecked = () => setCheckedIds(new Set())

  const onListKeyDown = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const current = visible.findIndex((item) => item.id === tabStop)
    const target = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: visible.length - 1,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    const item = visible[target]
    if (!item) return
    rows.current.get(item.id)?.focus()
    // Beside a pane, moving through the list also reads through it.
    if (isShown(paneRef.current)) select(item.id)
  }

  const groups: { label: string | null; items: T[] }[] = []
  for (const item of visible) {
    const label = groupBy?.(item) ?? null
    const last = groups.at(-1)
    if (last && last.label === label) last.items.push(item)
    else groups.push({ label, items: [item] })
  }

  const renderRow = (item: T) => {
    const isSelected = item.id === selectedId
    return (
      <li
        className={cn(
          "relative flex border-b border-border [contain-intrinsic-size:auto_--spacing(20)] [content-visibility:auto]",
          isSelected
            ? "bg-accent text-accent-foreground"
            : "[@media(hover:hover)]:hover:bg-muted/60"
        )}
        data-selected={isSelected || undefined}
        key={item.id}
      >
        {bulkActions ? (
          // The padding makes the whole left edge a target for the checkbox.
          <label className="flex shrink-0 cursor-pointer items-start ps-4 pe-1 pt-3.5 pointer-coarse:pe-3">
            <Checkbox
              aria-label={`Select ${getLabel(item)}`}
              checked={checkedIds.has(item.id)}
              onCheckedChange={(value) => check(item, value)}
              tabIndex={item.id === tabStop ? 0 : -1}
            />
          </label>
        ) : null}
        <button
          aria-current={isSelected ? "true" : undefined}
          className={cn(
            "min-w-0 flex-1 cursor-pointer py-3 pe-4 text-start outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            bulkActions ? "ps-2" : "ps-4"
          )}
          onClick={() => open(item)}
          onFocus={() => setFocusedId(item.id)}
          ref={(node) => {
            if (node) rows.current.set(item.id, node)
            else rows.current.delete(item.id)
          }}
          tabIndex={item.id === tabStop ? 0 : -1}
          type="button"
        >
          {renderItem(item)}
        </button>
      </li>
    )
  }

  const step = (offset: number) => {
    const item = position < 0 ? undefined : visible[position + offset]
    if (item) select(item.id)
  }

  return (
    <section
      className={cn(
        "@container/split flex h-176 max-h-dvh w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
        className
      )}
      data-bcn="list-detail"
      data-slot="list-detail"
      style={{ ...style, "--list-width": `${width}px` } as React.CSSProperties}
      {...props}
    >
      <div
        className={cn(
          "min-h-0 w-full min-w-0 flex-col @3xl/split:flex @3xl/split:w-(--list-width) @3xl/split:max-w-[50%] @3xl/split:shrink-0",
          selected ? "hidden" : "flex"
        )}
        data-bcn="list-detail"
        data-slot="list-detail-list"
        id={`${id}-list`}
      >
        {searchText || filters || bulkActions ? (
          <div className="flex shrink-0 flex-col gap-2 border-b border-border py-3">
            {searchText ? (
              <search className="px-3">
                <InputGroup>
                  <InputGroupAddon>
                    <SearchIcon aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-label={`Search ${listLabel.toLowerCase()}`}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setKept(new Set())
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown" && visible.length) {
                        event.preventDefault()
                        focusRow(visible[0].id)
                      } else if (event.key === "Escape" && query) {
                        event.preventDefault()
                        event.stopPropagation()
                        setQuery("")
                      }
                    }}
                    placeholder={searchPlaceholder}
                    ref={searchRef}
                    type="search"
                    value={query}
                  />
                </InputGroup>
              </search>
            ) : null}
            {filters || bulkActions ? (
              <div className="flex min-h-8 items-center gap-2 ps-4 pe-3 pointer-coarse:min-h-11">
                {bulkActions ? (
                  <Checkbox
                    aria-label={`Select all ${listLabel.toLowerCase()} in the list`}
                    checked={visible.length > 0 && checked.length === visible.length}
                    disabled={!visible.length}
                    indeterminate={checked.length > 0 && checked.length < visible.length}
                    onCheckedChange={() =>
                      checked.length
                        ? clearChecked()
                        : setCheckedIds(new Set(visible.map((item) => item.id)))
                    }
                  />
                ) : null}
                {bulkActions && checked.length ? (
                  <div className="flex min-w-0 flex-1 items-center gap-1 ps-1">
                    <span className="me-auto truncate text-sm/5 font-medium tabular-nums">
                      {checked.length} selected
                    </span>
                    {bulkActions(checked, clearChecked)}
                    <Button
                      aria-label="Clear selection"
                      onClick={() => {
                        clearChecked()
                        focusRow(tabStop)
                      }}
                      size="icon-sm"
                      variant="ghost"
                    >
                      <XIcon />
                    </Button>
                  </div>
                ) : filters ? (
                  <ToggleGroup
                    aria-label={`Filter ${listLabel.toLowerCase()}`}
                    className={cn("min-w-0 overflow-x-auto", !bulkActions && "-ms-1")}
                    onValueChange={(value) => {
                      const [next] = value as string[]
                      if (!next) return
                      setFilterId(next)
                      setKept(new Set())
                    }}
                    size="sm"
                    value={filterId ? [filterId] : []}
                  >
                    {filters.map((item) => (
                      <ToggleGroupItem key={item.id} value={item.id}>
                        {item.label}
                        {item.showCount ? (
                          <span className="text-muted-foreground tabular-nums">
                            {items.filter(item.match).length}
                          </span>
                        ) : null}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
        <p aria-live="polite" className="sr-only">
          {words.length ? `${visible.length} found` : ""}
        </p>

        <nav
          aria-busy={loading || undefined}
          aria-label={listLabel}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain select-none"
          onClickCapture={(event) => {
            shiftHeld.current = event.shiftKey
          }}
          onKeyDown={onListKeyDown}
        >
          {loading && !items.length ? (
            <LoadingRows />
          ) : visible.length ? (
            <>
              {groups.map((group, index) =>
                group.label === null ? (
                  <ul key="all">{group.items.map(renderRow)}</ul>
                ) : (
                  <div key={`${group.label}-${index}`}>
                    <h3
                      className="sticky top-0 z-1 border-b border-border bg-card px-4 py-1.5 text-xs/4 font-medium text-muted-foreground"
                      id={`${id}-group-${index}`}
                    >
                      {group.label}
                    </h3>
                    <ul aria-labelledby={`${id}-group-${index}`}>{group.items.map(renderRow)}</ul>
                  </div>
                )
              )}
              {onLoadMore ? <LoadMore onLoadMore={onLoadMore} /> : null}
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-sm/5 text-muted-foreground">
              {!items.length ? (
                empty
              ) : words.length ? (
                <>
                  <p className="max-w-full wrap-anywhere">Nothing matches “{query.trim()}”</p>
                  <Button
                    onClick={() => {
                      setQuery("")
                      searchRef.current?.focus()
                    }}
                    size="sm"
                    variant="outline"
                  >
                    Clear search
                  </Button>
                </>
              ) : (
                <p>Nothing in {filter?.label ?? "this list"}</p>
              )}
              {items.length && onLoadMore ? <LoadMore onLoadMore={onLoadMore} /> : null}
            </div>
          )}
        </nav>
      </div>

      <ResizeHandle
        controls={`${id}-list`}
        initialWidth={clampWidth(defaultListWidth)}
        onChange={setWidth}
        onCommit={onListWidthChange}
        width={width}
      />

      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 flex-col @3xl/split:flex",
          selected ? "flex" : "hidden"
        )}
        data-bcn="list-detail"
        data-slot="list-detail-pane"
        onKeyDown={(event) => {
          const target = event.target as HTMLElement
          // Menus and dialogs opened from here render elsewhere but still bubble to this handler.
          if (event.key !== "Escape" || event.defaultPrevented) return
          if (!event.currentTarget.contains(target)) return
          if (target.closest("input, textarea, select, [contenteditable]")) return
          if (isShown(document.getElementById(`${id}-list`))) focusRow(selectedId)
          else close()
        }}
        ref={paneRef}
      >
        {selected ? (
          <>
            <div className="flex min-h-14 shrink-0 items-center gap-1 border-b border-border px-2 py-2 @3xl/split:px-4">
              <Button
                aria-label="Back to the list"
                className="@3xl/split:hidden"
                onClick={close}
                size="icon"
                variant="ghost"
              >
                <ArrowLeftIcon className="rtl:rotate-180" />
              </Button>
              <div className="flex min-w-0 flex-1 items-center gap-1">
                {renderActions?.(selected)}
              </div>
              {position >= 0 ? (
                <span className="px-1 text-xs/4 whitespace-nowrap text-muted-foreground tabular-nums">
                  {position + 1} of {visible.length}
                </span>
              ) : null}
              <Button
                aria-label="Previous"
                className="aria-disabled:border-transparent aria-disabled:bg-transparent"
                aria-disabled={position <= 0}
                onClick={() => step(-1)}
                size="icon"
                variant="ghost"
              >
                <ChevronUpIcon />
              </Button>
              <Button
                aria-label="Next"
                className="aria-disabled:border-transparent aria-disabled:bg-transparent"
                aria-disabled={position < 0 || position === visible.length - 1}
                onClick={() => step(1)}
                size="icon"
                variant="ghost"
              >
                <ChevronDownIcon />
              </Button>
            </div>
            <div
              aria-label={getLabel(selected)}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              key={selected.id}
              ref={bodyRef}
              role="region"
              tabIndex={0}
            >
              {renderDetail(selected)}
            </div>
            {renderFooter ? (
              <div className="shrink-0 border-t border-border" key={`${selected.id}-footer`}>
                {renderFooter(selected)}
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-sm/5 text-muted-foreground">
            {placeholder}
          </div>
        )}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Row content
 * -----------------------------------------------------------------------------------------------*/

export interface ListDetailItemProps {
  title: React.ReactNode
  /** Short text at the end of the first line, such as a time or an amount. */
  meta?: React.ReactNode
  description?: React.ReactNode
  /** A first look at the content, cut after one line. */
  preview?: React.ReactNode
  /** Status or labels below the text. */
  badges?: React.ReactNode
  /** Before the text, such as an avatar. */
  media?: React.ReactNode
  unread?: boolean
}

/** The usual row: a title, its time and up to two lines of text. */
export function ListDetailItem({
  title,
  meta,
  description,
  preview,
  badges,
  media,
  unread = false,
}: ListDetailItemProps) {
  return (
    <span data-bcn="list-detail" className="flex min-w-0 items-start gap-3">
      {media}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-baseline gap-2 text-sm/5">
          <span className={cn("min-w-0 flex-1 truncate", unread ? "font-semibold" : "font-medium")}>
            {unread ? <span className="sr-only">Unread: </span> : null}
            {title}
          </span>
          {meta ? (
            <span className="shrink-0 text-xs/4 text-muted-foreground tabular-nums in-data-selected:text-inherit">
              {meta}
            </span>
          ) : null}
          {unread ? (
            <span aria-hidden className="size-2 shrink-0 self-center rounded-full bg-primary" />
          ) : null}
        </span>
        {description ? (
          <span className={cn("truncate text-sm/5", unread && "font-medium")}>{description}</span>
        ) : null}
        {preview ? (
          <span className="truncate text-sm/5 text-muted-foreground in-data-selected:text-inherit">
            {preview}
          </span>
        ) : null}
        {badges ? <span className="mt-1.5 flex flex-wrap gap-1">{badges}</span> : null}
      </span>
    </span>
  )
}

function LoadingRows() {
  return (
    <div data-bcn="list-detail">
      <span className="sr-only">Loading</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          aria-hidden
          className="flex flex-col gap-2 border-b border-border px-4 py-3.5"
          key={index}
        >
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
      ))}
    </div>
  )
}

function LoadMore({ onLoadMore }: { onLoadMore: () => void | Promise<unknown> }) {
  const [state, setState] = React.useState<"idle" | "loading" | "failed">("idle")
  return (
    <div data-bcn="list-detail" className="flex flex-col items-center gap-2 p-3">
      {state === "failed" ? (
        <p className="text-sm/5 text-destructive" role="alert">
          The rest could not be loaded.
        </p>
      ) : null}
      <Button
        loading={state === "loading"}
        onClick={async () => {
          setState("loading")
          try {
            await onLoadMore()
            setState("idle")
          } catch {
            setState("failed")
          }
        }}
        size="sm"
        variant="outline"
      >
        {state === "failed" ? "Try again" : "Load more"}
      </Button>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Resizing
 * -----------------------------------------------------------------------------------------------*/

interface ResizeHandleProps {
  controls: string
  width: number
  initialWidth: number
  onChange: (width: number) => void
  onCommit?: (width: number) => void
}

function ResizeHandle({ controls, width, initialWidth, onChange, onCommit }: ResizeHandleProps) {
  const drag = React.useRef<{ x: number; width: number; direction: number } | null>(null)
  const latest = React.useRef(width)

  const directionOf = (element: Element) => (getComputedStyle(element).direction === "rtl" ? -1 : 1)
  const change = (next: number) => {
    latest.current = clampWidth(next)
    onChange(latest.current)
  }
  const commit = (next: number) => {
    change(next)
    onCommit?.(latest.current)
  }

  return (
    <div
      data-bcn="list-detail"
      aria-controls={controls}
      aria-label="Resize the list"
      aria-orientation="vertical"
      aria-valuemax={MAX_WIDTH}
      aria-valuemin={MIN_WIDTH}
      aria-valuenow={width}
      aria-valuetext={`${width} pixels`}
      className="relative z-2 hidden w-px shrink-0 cursor-col-resize touch-none bg-border outline-none after:absolute after:inset-y-0 after:-inset-x-1.5 focus-visible:bg-ring focus-visible:outline-1 focus-visible:outline-ring data-dragging:bg-ring @3xl/split:block pointer-coarse:after:-inset-x-3 [@media(hover:hover)]:hover:bg-ring"
      onDoubleClick={() => commit(initialWidth)}
      onKeyDown={(event) => {
        const direction = directionOf(event.currentTarget)
        const next = {
          ArrowLeft: width - 16 * direction,
          ArrowRight: width + 16 * direction,
          Home: MIN_WIDTH,
          End: MAX_WIDTH,
        }[event.key]
        if (next === undefined) return
        event.preventDefault()
        commit(next)
      }}
      onLostPointerCapture={(event) => {
        if (!drag.current) return
        drag.current = null
        delete event.currentTarget.dataset.dragging
        onCommit?.(latest.current)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        event.currentTarget.dataset.dragging = ""
        latest.current = width
        drag.current = { x: event.clientX, width, direction: directionOf(event.currentTarget) }
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        const { x, width: from, direction } = drag.current
        change(from + (event.clientX - x) * direction)
      }}
      role="separator"
      tabIndex={0}
    />
  )
}
