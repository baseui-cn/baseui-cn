"use client"

import * as React from "react"
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  GripVertical,
  Search,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Listbox, ListboxItem, ListboxLabel, ListboxList } from "@/components/ui/listbox"
import { cn } from "@/lib/utils"

type BaseUIKeyboardEvent = React.KeyboardEvent<HTMLDivElement> & {
  preventBaseUIHandler?: () => void
}

function usePointerSensors() {
  return useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  )
}

/** Returns a key handler that moves the highlighted item with Alt+ArrowUp / Alt+ArrowDown. */
function useAltArrowReorder(
  items: string[],
  highlighted: string | undefined,
  onMove: (from: number, to: number) => void
) {
  return (event: BaseUIKeyboardEvent) => {
    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
    if (highlighted === undefined) return
    const from = items.indexOf(highlighted)
    const to = event.key === "ArrowUp" ? from - 1 : from + 1
    event.preventDefault()
    event.preventBaseUIHandler?.()
    if (from === -1 || to < 0 || to >= items.length) return
    onMove(from, to)
  }
}

function SortableOption({
  id,
  children,
  className,
  onDoubleClick,
}: {
  id: string
  children: React.ReactNode
  className?: string
  onDoubleClick?: () => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  // The option keeps Base UI's role and keyboard handling; only the grip starts a pointer drag.
  const { role: _role, tabIndex: _tabIndex, ...dragAttributes } = attributes

  return (
    <ListboxItem
      ref={setNodeRef}
      value={id}
      onDoubleClick={onDoubleClick}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && "z-10 opacity-40", className)}
    >
      <span
        ref={setActivatorNodeRef}
        aria-hidden="true"
        className="-ms-1 flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground active:cursor-grabbing [@media(hover:hover)]:hover:bg-background"
        {...dragAttributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" />
      </span>
      {children}
    </ListboxItem>
  )
}

const initialTasks = [
  "Triage new issues",
  "Review open pull requests",
  "Write release notes",
  "Update the roadmap",
  "Reply to community questions",
]

function ListboxSortablePreview() {
  const [items, setItems] = React.useState(initialTasks)
  const [highlighted, setHighlighted] = React.useState<string>()
  const [announcement, setAnnouncement] = React.useState("")
  const sensors = usePointerSensors()

  const move = (from: number, to: number) => {
    setItems((current) => arrayMove(current, from, to))
    setAnnouncement(`${items[from]} moved to position ${to + 1} of ${items.length}.`)
  }

  const onKeyDown = useAltArrowReorder(items, highlighted, move)

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    move(items.indexOf(String(active.id)), items.indexOf(String(over.id)))
  }

  return (
    <div className="w-full max-w-sm">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis]}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          <Listbox
            onItemHighlighted={(value) =>
              setHighlighted(typeof value === "string" ? value : undefined)
            }
          >
            <ListboxLabel>Today&apos;s priorities</ListboxLabel>
            <ListboxList onKeyDown={onKeyDown} aria-describedby="listbox-sortable-hint">
              {items.map((item, index) => (
                <SortableOption key={item} id={item}>
                  <span className="w-4 shrink-0 text-xs text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                  {item}
                </SortableOption>
              ))}
            </ListboxList>
          </Listbox>
        </SortableContext>
      </DndContext>
      <p id="listbox-sortable-hint" className="mt-2 text-xs text-muted-foreground">
        Drag the handle, or press Alt+Up / Alt+Down on an item to move it.
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

type Column = "available" | "selected"

const initialColumns: Record<Column, string[]> = {
  available: ["Name", "Email", "Company", "Role", "Country", "Last seen", "Plan"],
  selected: ["Status", "Created"],
}

const columnLabels: Record<Column, string> = {
  available: "Available columns",
  selected: "Visible columns",
}

function TransferList({
  id,
  items,
  value,
  onValueChange,
  onOpen,
}: {
  id: Column
  items: string[]
  value: string[]
  onValueChange: (value: string[]) => void
  onOpen: (item: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div className="flex min-w-0 flex-col">
      <Listbox multiple="opt-in" value={value} onValueChange={onValueChange}>
        <ListboxLabel className="text-xs text-muted-foreground">
          {columnLabels[id]} ({items.length})
        </ListboxLabel>
        <SortableContext id={id} items={items} strategy={verticalListSortingStrategy}>
          <ListboxList
            ref={setNodeRef}
            className={cn("h-64 max-h-none", isOver && "border-ring bg-muted/40")}
          >
            {items.length === 0 ? (
              <div
                className="m-auto px-4 text-center text-xs text-muted-foreground"
                role="presentation"
              >
                Drag items here
              </div>
            ) : (
              items.map((item) => (
                <SortableOption key={item} id={item} onDoubleClick={() => onOpen(item)}>
                  {item}
                </SortableOption>
              ))
            )}
          </ListboxList>
        </SortableContext>
      </Listbox>
    </div>
  )
}

function ListboxTransferPreview() {
  const [columns, setColumns] = React.useState(initialColumns)
  const [selection, setSelection] = React.useState<Record<Column, string[]>>({
    available: [],
    selected: [],
  })
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const sensors = usePointerSensors()

  const findColumn = (id: string): Column | undefined => {
    if (id === "available" || id === "selected") return id
    return (Object.keys(columns) as Column[]).find((key) => columns[key].includes(id))
  }

  const moveItems = (from: Column, to: Column, ids: string[]) => {
    if (!ids.length) return
    setColumns((current) => ({
      ...current,
      [from]: current[from].filter((item) => !ids.includes(item)),
      [to]: [...current[to], ...ids.filter((item) => current[from].includes(item))],
    }))
    setSelection({ available: [], selected: [] })
    setAnnouncement(`Moved ${ids.join(", ")} to ${columnLabels[to].toLowerCase()}.`)
  }

  const onDragStart = ({ active }: DragStartEvent) => setActiveId(String(active.id))

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const from = findColumn(String(active.id))
    const to = findColumn(String(over.id))
    if (!from || !to || from === to) return
    setColumns((current) => {
      const overIndex = current[to].indexOf(String(over.id))
      const insertAt = overIndex === -1 ? current[to].length : overIndex
      return {
        ...current,
        [from]: current[from].filter((item) => item !== active.id),
        [to]: [
          ...current[to].slice(0, insertAt),
          String(active.id),
          ...current[to].slice(insertAt),
        ],
      }
    })
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    if (!over) return
    const column = findColumn(String(active.id))
    if (!column || column !== findColumn(String(over.id))) return
    const from = columns[column].indexOf(String(active.id))
    const to = columns[column].indexOf(String(over.id))
    if (to !== -1 && from !== to) {
      setColumns((current) => ({ ...current, [column]: arrayMove(current[column], from, to) }))
    }
  }

  return (
    <div className="w-full max-w-lg">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 max-sm:grid-cols-1">
          <TransferList
            id="available"
            items={columns.available}
            value={selection.available}
            onValueChange={(value) => setSelection((current) => ({ ...current, available: value }))}
            onOpen={(item) => moveItems("available", "selected", [item])}
          />
          <div className="flex flex-col gap-1.5 max-sm:flex-row max-sm:justify-center">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Show selected columns"
              disabled={!selection.available.length}
              onClick={() => moveItems("available", "selected", selection.available)}
            >
              <ChevronRight className="max-sm:rotate-90" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Show all columns"
              disabled={!columns.available.length}
              onClick={() => moveItems("available", "selected", columns.available)}
            >
              <ChevronsRight className="max-sm:rotate-90" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Hide selected columns"
              disabled={!selection.selected.length}
              onClick={() => moveItems("selected", "available", selection.selected)}
            >
              <ChevronLeft className="max-sm:rotate-90" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Hide all columns"
              disabled={!columns.selected.length}
              onClick={() => moveItems("selected", "available", columns.selected)}
            >
              <ChevronsLeft className="max-sm:rotate-90" />
            </Button>
          </div>
          <TransferList
            id="selected"
            items={columns.selected}
            value={selection.selected}
            onValueChange={(value) => setSelection((current) => ({ ...current, selected: value }))}
            onOpen={(item) => moveItems("selected", "available", [item])}
          />
        </div>
        <DragOverlay>
          {activeId ? (
            <div className="flex items-center gap-2 rounded-md border border-border bg-popover px-2 py-1.5 text-sm shadow-md">
              <GripVertical className="size-3.5 text-muted-foreground" aria-hidden="true" />
              {activeId}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      <p className="mt-2 text-xs text-muted-foreground">
        Drag between lists, double-click an item, or select items (Ctrl/Cmd or Shift for more) and
        use the arrow buttons.
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

const countries = [
  "Argentina",
  "Australia",
  "Brazil",
  "Canada",
  "Denmark",
  "Egypt",
  "France",
  "Germany",
  "India",
  "Japan",
  "Kenya",
  "Mexico",
  "Netherlands",
  "New Zealand",
  "Norway",
  "Singapore",
  "South Africa",
  "Spain",
  "United Kingdom",
  "United States",
]

function ListboxSearchablePreview() {
  const [query, setQuery] = React.useState("")
  const [value, setValue] = React.useState<string[]>(["India"])
  const results = countries.filter((country) =>
    country.toLowerCase().includes(query.trim().toLowerCase())
  )

  return (
    <div className="w-full max-w-xs">
      <Listbox multiple value={value} onValueChange={setValue}>
        <ListboxLabel>Shipping countries</ListboxLabel>
        <div className="relative mb-2">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 z-1 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            size="sm"
            placeholder="Filter countries"
            aria-label="Filter countries"
            value={query}
            onValueChange={setQuery}
            className="[&_[data-slot=input]]:ps-8"
          />
        </div>
        <ListboxList className="h-56 max-h-none">
          {results.map((country) => (
            <ListboxItem key={country} value={country}>
              {country}
            </ListboxItem>
          ))}
          {results.length === 0 ? (
            <div role="presentation" className="m-auto text-xs text-muted-foreground">
              No countries match “{query}”.
            </div>
          ) : null}
        </ListboxList>
      </Listbox>
      <p className="mt-2 text-xs text-muted-foreground">
        {value.length} selected{value.length ? `: ${value.join(", ")}` : ""}
      </p>
    </div>
  )
}

const plans = [
  { value: "hobby", name: "Hobby", price: "$0", detail: "1 project, community support" },
  { value: "pro", name: "Pro", price: "$20", detail: "Unlimited projects, email support" },
  { value: "team", name: "Team", price: "$60", detail: "SSO, audit log, shared billing" },
  {
    value: "enterprise",
    name: "Enterprise",
    price: "Custom",
    detail: "SLA and a dedicated manager",
  },
]

function ListboxRichOptionsPreview() {
  return (
    <div className="w-full max-w-sm">
      <Listbox defaultValue="pro">
        <ListboxLabel>Plan</ListboxLabel>
        <ListboxList className="gap-1">
          {plans.map((plan) => (
            <ListboxItem
              key={plan.value}
              value={plan.value}
              label={plan.name}
              className="items-start rounded-md border border-transparent px-3 py-2.5 data-[selected]:border-ring data-[selected]:bg-muted/60"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{plan.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {plan.price}
                    {plan.price.startsWith("$") ? "/mo" : ""}
                  </span>
                </span>
                <span className="text-xs font-normal text-muted-foreground">{plan.detail}</span>
              </span>
            </ListboxItem>
          ))}
        </ListboxList>
      </Listbox>
    </div>
  )
}

export const listboxDndPreviewMap: Record<string, React.ComponentType> = {
  "listbox-sortable": ListboxSortablePreview,
  "listbox-transfer": ListboxTransferPreview,
  "listbox-searchable": ListboxSearchablePreview,
  "listbox-rich-options": ListboxRichOptionsPreview,
}
