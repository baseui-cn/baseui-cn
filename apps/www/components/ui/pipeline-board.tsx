/*! @license MIT | baseui-cn/pipeline-board | https://baseui-cn.com */
"use client"

/**
 * Pipeline Board: deals in stages, with a count and total per stage. Move a deal
 * by dragging it, from the keyboard, or with its "Move to" menu.
 *
 *   <PipelineBoard stages={stages} deals={deals} onMove={(move) => saveMove(move)} />
 *
 * A move shows at once. Return a promise from `onMove` and the deal goes back,
 * with your error message, if it rejects. Store the order with `beforeId` and
 * `afterId` (the deals now below and above it) rather than the index, so two
 * people moving deals at the same time don't undo each other's work.
 *
 * A stage with `kind: "lost"` asks for a reason first. It arrives as `move.lostReason`.
 */

import * as React from "react"
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  CalendarIcon,
  EllipsisIcon,
  GripVerticalIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

export interface PipelineStage {
  id: string
  name: string
  /** Defaults to "open". Moving a deal to a "lost" stage asks why. */
  kind?: "open" | "won" | "lost"
  /** Chance of winning a deal in this stage, 0 to 1. Adds a weighted total. */
  probability?: number
}

export interface PipelineDeal {
  id: string
  name: string
  stageId: string
  value: number
  company?: string
  owner?: { name: string; image?: string }
  /** Expected close date, as `YYYY-MM-DD`. */
  closeDate?: string
  /** Days without activity. Set it only once a deal has been quiet for too long. */
  staleDays?: number
  /** Makes the name a link. Use `onOpenDeal` to open a drawer instead. */
  href?: string
}

export interface PipelineMove {
  dealId: string
  fromStageId: string
  toStageId: string
  /** The deal now directly below this one, or null at the end of the stage. */
  beforeId: string | null
  /** The deal now directly above this one, or null at the start of the stage. */
  afterId: string | null
  lostReason?: { reason: string; note?: string }
}

export interface PipelineBoardProps extends Omit<React.ComponentProps<"section">, "title"> {
  stages: PipelineStage[]
  /** Every deal, in display order. */
  deals: PipelineDeal[]
  onMove: (move: PipelineMove) => void | Promise<unknown>
  title?: string
  /** Adds an "Add deal" button to each open stage. */
  onAddDeal?: (stage: PipelineStage) => void
  onOpenDeal?: (deal: PipelineDeal) => void
  /** Turn off for people who can't edit deals. */
  canMove?: boolean
  lostReasons?: string[]
  /** ISO 4217 code. Defaults to USD. */
  currency?: string
  locale?: string
  /** Today, as `YYYY-MM-DD`, for overdue dates. Without it, no date is marked overdue. */
  today?: string
}

const DEFAULT_LOST_REASONS = [
  "Price",
  "Chose a competitor",
  "Missing feature",
  "No decision",
  "Other",
]
const EVERYONE = "everyone"

/** Puts a deal in a stage, directly above `beforeId`, or last in that stage. */
function placeDeal(
  deals: PipelineDeal[],
  dealId: string,
  stageId: string,
  beforeId: string | null
): PipelineDeal[] {
  const deal = deals.find((item) => item.id === dealId)
  if (!deal) return deals
  const rest = deals.filter((item) => item.id !== dealId)
  const moved = { ...deal, stageId }
  let index = beforeId ? rest.findIndex((item) => item.id === beforeId) : -1
  if (index === -1)
    index = rest.findLastIndex((item) => item.stageId === stageId) + 1 || rest.length
  return [...rest.slice(0, index), moved, ...rest.slice(index)]
}

function neighbours(deals: PipelineDeal[], dealId: string) {
  const stageId = deals.find((deal) => deal.id === dealId)?.stageId
  const column = deals.filter((deal) => deal.stageId === stageId)
  const index = column.findIndex((deal) => deal.id === dealId)
  return { beforeId: column[index + 1]?.id ?? null, afterId: column[index - 1]?.id ?? null }
}

export function PipelineBoard({
  stages,
  deals,
  onMove,
  title = "Pipeline",
  onAddDeal,
  onOpenDeal,
  canMove = true,
  lostReasons = DEFAULT_LOST_REASONS,
  currency = "USD",
  locale = "en-US",
  today,
  className,
  ...props
}: PipelineBoardProps) {
  const id = React.useId()
  const [items, setItems] = React.useState(deals)
  const [saving, setSaving] = React.useState<PipelineMove[]>([])
  const [preview, setPreview] = React.useState<PipelineDeal[] | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [losing, setLosing] = React.useState<PipelineMove | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [owner, setOwner] = React.useState(EVERYONE)
  const grips = React.useRef(new Map<string, HTMLButtonElement>())
  const settled = React.useRef<string | null>(null)

  // A spinner replaces the controls while a move is saved, which drops keyboard focus. Put it back.
  React.useEffect(() => {
    if (!settled.current || saving.some((move) => move.dealId === settled.current)) return
    const grip = grips.current.get(settled.current)
    settled.current = null
    if (!document.activeElement || document.activeElement === document.body)
      grip?.focus({ preventScroll: true })
  }, [saving])

  // New data replaces ours, except for moves that are still being saved.
  const [source, setSource] = React.useState(deals)
  if (source !== deals) {
    setSource(deals)
    setItems(
      saving.reduce(
        (list, move) => placeDeal(list, move.dealId, move.toStageId, move.beforeId),
        deals
      )
    )
  }

  const money = React.useMemo(() => {
    const full = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    })
    const short = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      minimumFractionDigits: 0, // Node and browsers disagree on the default.
      maximumFractionDigits: 1,
    })
    return {
      full: (value: number) => full.format(value),
      short: (value: number) => short.format(value),
    }
  }, [currency, locale])

  const owners = [...new Set(items.flatMap((deal) => (deal.owner ? [deal.owner.name] : [])))].sort()
  const query = search.trim().toLowerCase()
  const isVisible = (deal: PipelineDeal) =>
    (owner === EVERYONE || deal.owner?.name === owner) &&
    (!query || `${deal.name} ${deal.company ?? ""}`.toLowerCase().includes(query))
  const filtered = query !== "" || owner !== EVERYONE
  const board = (preview ?? items).filter((deal) => isVisible(deal) || deal.id === activeId)
  const inStage = (stageId: string) => board.filter((deal) => deal.stageId === stageId)
  const openStages = new Set(
    stages.filter((stage) => (stage.kind ?? "open") === "open").map((stage) => stage.id)
  )
  const openDeals = board.filter((deal) => openStages.has(deal.stageId))
  const active = items.find((deal) => deal.id === activeId)
  const savingIds = new Set(saving.map((move) => move.dealId))

  const stageName = (stageId?: string) => stages.find((stage) => stage.id === stageId)?.name ?? ""
  const dealName = (dealId: string | number) =>
    items.find((deal) => deal.id === String(dealId))?.name ?? "Deal"

  const commit = async (move: PipelineMove) => {
    const origin = items.find((deal) => deal.id === move.dealId)
    if (!origin) return
    const originBefore = neighbours(items, move.dealId).beforeId
    setError(null)
    setItems((current) => placeDeal(current, move.dealId, move.toStageId, move.beforeId))
    setSaving((current) => [...current, move])
    try {
      await onMove(move)
      setAnnouncement(`${origin.name} is now in ${stageName(move.toStageId)}.`)
    } catch (cause) {
      setItems((current) => placeDeal(current, move.dealId, move.fromStageId, originBefore))
      setError(
        `${origin.name} was not moved. ${
          cause instanceof Error && cause.message ? cause.message : "Try again."
        }`
      )
    } finally {
      setSaving((current) => current.filter((entry) => entry !== move))
      settled.current = move.dealId
    }
  }

  const requestMove = (next: PipelineDeal[], dealId: string) => {
    const from = items.find((deal) => deal.id === dealId)
    const to = next.find((deal) => deal.id === dealId)
    if (!from || !to) return
    const position = neighbours(next, dealId)
    const previous = neighbours(items, dealId)
    if (
      from.stageId === to.stageId &&
      position.beforeId === previous.beforeId &&
      position.afterId === previous.afterId
    ) {
      return
    }
    const move = { dealId, fromStageId: from.stageId, toStageId: to.stageId, ...position }
    const target = stages.find((stage) => stage.id === to.stageId)
    if (target?.kind === "lost" && from.stageId !== to.stageId) setLosing(move)
    else void commit(move)
  }

  /** The board as it would look with the dragged deal dropped on `overId`. */
  const dropOn = (current: PipelineDeal[], dealId: string, overId: string) => {
    if (dealId === overId) return current
    if (stages.some((stage) => stage.id === overId)) {
      const deal = current.find((item) => item.id === dealId)
      return deal?.stageId === overId ? current : placeDeal(current, dealId, overId, null)
    }
    const over = current.find((item) => item.id === overId)
    if (!over) return current
    const column = current.filter((item) => item.stageId === over.stageId && isVisible(item))
    const from = column.findIndex((item) => item.id === dealId)
    const to = column.findIndex((item) => item.id === overId)
    // Moving down within a stage lands below the deal under the pointer.
    if (from !== -1 && from < to) {
      const all = current.filter((item) => item.stageId === over.stageId && item.id !== dealId)
      const below = all[all.findIndex((item) => item.id === overId) + 1]
      return placeDeal(current, dealId, over.stageId, below?.id ?? null)
    }
    return placeDeal(current, dealId, over.stageId, overId)
  }

  const reset = () => {
    setActiveId(null)
    setPreview(null)
  }

  const onDragStart = ({ active: dragged }: DragStartEvent) => {
    setActiveId(String(dragged.id))
    setPreview(items)
  }

  const onDragOver = ({ active: dragged, over }: DragOverEvent) => {
    if (!over) return
    setPreview((current) => {
      const base = current ?? items
      const next = dropOn(base, String(dragged.id), String(over.id))
      const stageOf = (list: PipelineDeal[]) => list.find((deal) => deal.id === dragged.id)?.stageId
      // Within a stage dnd-kit already shows the new order; only a stage change needs a re-render.
      return stageOf(next) === stageOf(base) ? base : next
    })
  }

  const onDragEnd = ({ active: dragged, over }: DragEndEvent) => {
    if (over)
      requestMove(dropOn(preview ?? items, String(dragged.id), String(over.id)), String(dragged.id))
    reset()
  }

  // Up and down reorder. Left and right jump to the next stage, level with the deal.
  const coordinateGetter: KeyboardCoordinateGetter = (event, args) => {
    const step = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0
    if (step === 0) return sortableKeyboardCoordinates(event, args)
    event.preventDefault()
    const { active: dragged, collisionRect, droppableRects } = args.context
    if (!dragged || !collisionRect) return undefined
    const stageId = board.find((deal) => deal.id === dragged.id)?.stageId
    const target = stages[stages.findIndex((stage) => stage.id === stageId) + step]
    if (!target) return undefined
    const rects = inStage(target.id).flatMap((deal) => droppableRects.get(deal.id) ?? [])
    const distance = (top: number) => Math.abs(top - collisionRect.top)
    const nearest = rects.sort((a, b) => distance(a.top) - distance(b.top))[0]
    const rect = nearest ?? droppableRects.get(target.id)
    return rect ? { x: rect.left, y: rect.top } : undefined
  }

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter })
  )

  const announcements: Announcements = {
    onDragStart: ({ active: dragged }) => `Picked up ${dealName(dragged.id)}.`,
    onDragOver: ({ active: dragged, over }) => {
      if (!over) return undefined
      const next = dropOn(preview ?? items, String(dragged.id), String(over.id))
      const stageId = next.find((deal) => deal.id === dragged.id)?.stageId
      const column = next.filter((deal) => deal.stageId === stageId && isVisible(deal))
      const position = column.findIndex((deal) => deal.id === dragged.id) + 1
      return `${stageName(stageId)}, position ${position} of ${column.length}.`
    },
    onDragEnd: ({ active: dragged }) => `Dropped ${dealName(dragged.id)}.`,
    onDragCancel: ({ active: dragged }) => `Canceled. ${dealName(dragged.id)} stays where it was.`,
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex w-full min-w-0 flex-col gap-4", className)}
      data-bcn="pipeline-board"
      data-slot="pipeline-board"
      {...props}
    >
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg/6 font-semibold" id={`${id}-title`}>
            {title}
          </h2>
          <p className="text-sm/5 text-muted-foreground">
            {money.full(openDeals.reduce((sum, deal) => sum + deal.value, 0))} in {openDeals.length}{" "}
            open {openDeals.length === 1 ? "deal" : "deals"}
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <InputGroup className="min-w-40 flex-1 sm:w-56 sm:flex-none">
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search deals"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search deals"
              type="search"
              value={search}
            />
          </InputGroup>
          {owners.length > 1 ? (
            <Select
              items={{
                [EVERYONE]: "All owners",
                ...Object.fromEntries(owners.map((name) => [name, name])),
              }}
              onValueChange={(value) => setOwner(value ?? EVERYONE)}
              value={owner}
            >
              <SelectTrigger aria-label="Owner" className="min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={EVERYONE}>All owners</SelectItem>
                {owners.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
        </div>
      </header>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      {error ? (
        <div
          className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 py-1.5 ps-3 pe-1.5 text-sm/5 text-destructive"
          role="alert"
        >
          <span className="min-w-0 wrap-anywhere">{error}</span>
          <Button
            aria-label="Dismiss"
            className="text-destructive"
            onClick={() => setError(null)}
            size="icon-xs"
            variant="ghost"
          >
            <XIcon />
          </Button>
        </div>
      ) : null}
      {filtered && board.length === 0 ? (
        <p className="flex flex-wrap items-center gap-2 text-sm/5 text-muted-foreground">
          No deals match.
          <Button
            onClick={() => {
              setSearch("")
              setOwner(EVERYONE)
            }}
            size="xs"
            variant="outline"
          >
            Clear filters
          </Button>
        </p>
      ) : null}

      <DndContext
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "Press Space to pick up the deal. Use the arrow keys to move it, Space to drop it and Escape to cancel.",
          },
        }}
        collisionDetection={closestCorners}
        id={id}
        onDragCancel={reset}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
        onDragStart={onDragStart}
        sensors={sensors}
      >
        {/* Bleeds to the edge on phones, where one stage fills most of the screen. */}
        <div
          aria-label={`${title} stages`}
          className={cn(
            "relative flex gap-3 overflow-x-auto overscroll-x-contain rounded-xl pb-2 outline-none focus-visible:outline-2 focus-visible:outline-ring",
            !activeId && "max-sm:snap-x max-sm:snap-mandatory"
          )}
          role="group"
          tabIndex={0}
        >
          {stages.map((stage) => {
            const column = inStage(stage.id)
            return (
              <StageColumn
                deals={column}
                isOver={
                  active !== undefined &&
                  active.stageId !== stage.id &&
                  column.some((deal) => deal.id === activeId)
                }
                key={stage.id}
                money={money.short}
                onAddDeal={onAddDeal}
                stage={stage}
              >
                {column.map((deal) => (
                  <DealCard
                    canMove={canMove}
                    deal={deal}
                    gripRef={(node) => {
                      if (node) grips.current.set(deal.id, node)
                      else grips.current.delete(deal.id)
                    }}
                    key={deal.id}
                    locale={locale}
                    money={money.full}
                    onMoveTo={(stageId) =>
                      requestMove(placeDeal(items, deal.id, stageId, null), deal.id)
                    }
                    onOpen={onOpenDeal}
                    open={openStages.has(deal.stageId)}
                    saving={savingIds.has(deal.id)}
                    stages={stages}
                    today={today}
                  />
                ))}
              </StageColumn>
            )
          })}
        </div>
        <DragOverlay>
          {active ? (
            <div className="cursor-grabbing rounded-lg border border-border bg-card p-3 text-card-foreground shadow-lg">
              <DealSummary
                deal={active}
                locale={locale}
                money={money.full}
                open={openStages.has(active.stageId)}
                today={today}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <LostReasonDialog
        dealName={losing ? dealName(losing.dealId) : ""}
        key={losing?.dealId}
        onCancel={() => setLosing(null)}
        onConfirm={(lostReason) => {
          if (losing) void commit({ ...losing, lostReason })
          setLosing(null)
        }}
        open={losing !== null}
        reasons={lostReasons}
      />
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Stage
 * -----------------------------------------------------------------------------------------------*/

interface StageColumnProps {
  stage: PipelineStage
  deals: PipelineDeal[]
  isOver: boolean
  money: (value: number) => string
  onAddDeal?: (stage: PipelineStage) => void
  children: React.ReactNode
}

function StageColumn({ stage, deals, isOver, money, onAddDeal, children }: StageColumnProps) {
  const id = React.useId()
  const { setNodeRef } = useDroppable({ id: stage.id })
  const kind = stage.kind ?? "open"
  const total = deals.reduce((sum, deal) => sum + deal.value, 0)
  return (
    <section
      data-bcn="pipeline-board"
      aria-labelledby={id}
      className={cn(
        "flex w-72 shrink-0 snap-start flex-col rounded-xl bg-muted/60 p-2 transition-[background-color] duration-100 max-sm:w-[82%] motion-reduce:transition-none",
        isOver && "bg-accent"
      )}
    >
      <header className="px-1.5 pt-1 pb-2.5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn(
              "size-2 shrink-0 rounded-full",
              kind === "won" && "bg-success",
              kind === "lost" && "bg-destructive",
              kind === "open" && "bg-primary"
            )}
          />
          <h3 className="min-w-0 truncate text-sm/5 font-medium" id={id}>
            {stage.name}
          </h3>
          <span className="ms-auto text-xs/4 text-muted-foreground tabular-nums">
            <span className="sr-only">Deals: </span>
            {deals.length}
          </span>
        </div>
        <p className="mt-0.5 text-xs/4 text-muted-foreground tabular-nums">
          {money(total)}
          {kind === "open" && stage.probability !== undefined
            ? `, ${money(total * stage.probability)} weighted`
            : null}
        </p>
      </header>
      <SortableContext items={deals.map((deal) => deal.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex min-h-24 flex-1 flex-col gap-2" ref={setNodeRef}>
          {children}
          {deals.length === 0 ? (
            <li className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs/4 text-muted-foreground">
              No deals
            </li>
          ) : null}
        </ul>
      </SortableContext>
      {onAddDeal && kind === "open" ? (
        <Button
          aria-label={`Add deal to ${stage.name}`}
          className="mt-2 w-full justify-start text-muted-foreground"
          onClick={() => onAddDeal(stage)}
          size="sm"
          variant="ghost"
        >
          <PlusIcon />
          Add deal
        </Button>
      ) : null}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Deal
 * -----------------------------------------------------------------------------------------------*/

interface DealSummaryProps {
  deal: PipelineDeal
  open: boolean
  money: (value: number) => string
  locale: string
  today?: string
  name?: React.ReactNode
}

function DealSummary({ deal, open, money, locale, today, name }: DealSummaryProps) {
  const overdue = Boolean(open && deal.closeDate && today && deal.closeDate < today)
  return (
    <div data-bcn="pipeline-board" className="flex min-w-0 flex-col gap-2">
      <div className="min-w-0 pe-14">
        <div className="text-sm/5 font-medium wrap-anywhere">{name ?? deal.name}</div>
        {deal.company ? (
          <div className="truncate text-xs/4 text-muted-foreground">{deal.company}</div>
        ) : null}
      </div>
      <p className="text-base/6 font-semibold">{money(deal.value)}</p>
      {deal.closeDate || deal.staleDays || deal.owner ? (
        <div className="flex min-h-6 items-center gap-1.5">
          {deal.closeDate ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs/4 text-muted-foreground",
                overdue && "font-medium text-destructive"
              )}
            >
              <CalendarIcon aria-hidden className="size-3.5" />
              {overdue ? "Overdue " : <span className="sr-only">Closes </span>}
              {formatDay(deal.closeDate, locale)}
            </span>
          ) : null}
          {open && deal.staleDays ? (
            <Badge size="sm" variant="warning-outline">
              Quiet {deal.staleDays}d
            </Badge>
          ) : null}
          {deal.owner ? (
            <span className="ms-auto inline-flex" title={deal.owner.name}>
              <Avatar size="xs">
                {deal.owner.image ? <AvatarImage alt="" src={deal.owner.image} /> : null}
                <AvatarFallback aria-hidden>{initials(deal.owner.name)}</AvatarFallback>
              </Avatar>
              <span className="sr-only">Owner: {deal.owner.name}</span>
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

interface DealCardProps extends Omit<DealSummaryProps, "name"> {
  stages: PipelineStage[]
  canMove: boolean
  saving: boolean
  onMoveTo: (stageId: string) => void
  onOpen?: (deal: PipelineDeal) => void
  gripRef: (node: HTMLButtonElement | null) => void
}

function DealCard({
  stages,
  canMove,
  saving,
  onMoveTo,
  onOpen,
  gripRef,
  ...summary
}: DealCardProps) {
  const { deal } = summary
  const locked = !canMove || saving
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id, disabled: locked })
  const nameClass =
    "cursor-pointer rounded-sm text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:underline"

  return (
    <li
      data-bcn="pipeline-board"
      aria-busy={saving || undefined}
      className={cn(
        "relative rounded-lg border border-border bg-card p-3 text-card-foreground",
        !locked && "[@media(hover:hover)]:cursor-grab",
        isDragging && "opacity-40"
      )}
      // A mouse can drag the whole card. Touch and keyboard use the grip, so swiping still scrolls.
      onMouseDown={listeners?.onMouseDown as React.MouseEventHandler | undefined}
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <DealSummary
        {...summary}
        name={
          deal.href ? (
            <a className={nameClass} draggable={false} href={deal.href}>
              {deal.name}
            </a>
          ) : onOpen ? (
            <button className={nameClass} onClick={() => onOpen(deal)} type="button">
              {deal.name}
            </button>
          ) : (
            deal.name
          )
        }
      />
      {saving ? (
        <Spinner
          aria-label="Saving"
          className="absolute end-3 top-3 size-4 text-muted-foreground"
        />
      ) : canMove ? (
        <div className="absolute end-1.5 top-1.5 flex">
          <DropdownMenu>
            <DropdownMenuTrigger
              onMouseDown={(event) => event.stopPropagation()}
              render={
                <Button
                  aria-label={`Move ${deal.name}`}
                  className="text-muted-foreground"
                  size="icon-xs"
                  variant="ghost"
                />
              }
            >
              <EllipsisIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Move to</DropdownMenuLabel>
                {stages
                  .filter((stage) => stage.id !== deal.stageId)
                  .map((stage) => (
                    <DropdownMenuItem key={stage.id} onClick={() => onMoveTo(stage.id)}>
                      {stage.name}
                    </DropdownMenuItem>
                  ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            {...attributes}
            aria-label={`Drag ${deal.name}`}
            className="flex size-7 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:relative pointer-coarse:before:absolute pointer-coarse:before:-inset-2"
            onKeyDown={listeners?.onKeyDown as React.KeyboardEventHandler | undefined}
            onTouchStart={listeners?.onTouchStart as React.TouchEventHandler | undefined}
            ref={(node) => {
              setActivatorNodeRef(node)
              gripRef(node)
            }}
            type="button"
          >
            <GripVerticalIcon aria-hidden className="size-4" />
          </button>
        </div>
      ) : null}
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Lost reason
 * -----------------------------------------------------------------------------------------------*/

interface LostReasonDialogProps {
  open: boolean
  dealName: string
  reasons: string[]
  onCancel: () => void
  onConfirm: (lostReason: NonNullable<PipelineMove["lostReason"]>) => void
}

function LostReasonDialog({ open, dealName, reasons, onCancel, onConfirm }: LostReasonDialogProps) {
  const id = React.useId()
  const [reason, setReason] = React.useState<string | null>(null)
  const [note, setNote] = React.useState("")
  const [missing, setMissing] = React.useState(false)
  return (
    <Dialog data-bcn="pipeline-board" onOpenChange={(next) => !next && onCancel()} open={open}>
      <DialogContent>
        <form
          className="contents"
          onSubmit={(event) => {
            event.preventDefault()
            if (reason) onConfirm({ reason, note: note.trim() || undefined })
            else setMissing(true)
          }}
        >
          <DialogHeader>
            <DialogTitle>Why was this deal lost?</DialogTitle>
            <DialogDescription>
              {dealName} moves to lost once you choose a reason.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4 pb-1">
            <div className="flex flex-col gap-2">
              <RadioGroup
                aria-describedby={missing ? `${id}-error` : undefined}
                aria-label="Reason"
                onValueChange={(value) => {
                  setReason(value as string)
                  setMissing(false)
                }}
                value={reason}
              >
                {reasons.map((item) => (
                  <label
                    className="flex w-fit cursor-pointer items-center gap-2.5 text-sm/5"
                    key={item}
                  >
                    <RadioGroupItem value={item} />
                    {item}
                  </label>
                ))}
              </RadioGroup>
              {missing ? (
                <p className="text-sm/5 text-destructive" id={`${id}-error`} role="alert">
                  Choose a reason.
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm/5 font-medium" htmlFor={`${id}-note`}>
                Note (optional)
              </label>
              <Textarea
                id={`${id}-note`}
                onChange={(event) => setNote(event.target.value)}
                placeholder="What would have changed the outcome?"
                size="sm"
                value={note}
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button onClick={onCancel} variant="outline">
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Mark as lost
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase()
}

/** Formats `YYYY-MM-DD` without shifting it into another time zone. */
function formatDay(day: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`))
}
