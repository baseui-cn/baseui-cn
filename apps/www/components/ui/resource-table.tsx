/*! @license MIT | baseui-cn/resource-table | https://baseui-cn.com */
"use client"

/**
 * Resource Table: the list page for contacts, orders or any other record, built
 * on the Data Grid. Search, filters, saved views, sorting, column choice,
 * bulk actions and CSV export.
 *
 *   <ResourceTable
 *     title="Contacts"
 *     rows={contacts}
 *     columns={columns}
 *     getRowId={(contact) => contact.id}
 *     getRowLabel={(contact) => contact.name}
 *     filters={[{ id: "status", label: "Status", options, getValue: (contact) => contact.status }]}
 *   />
 *
 * Keep `rows`, `columns` and `filters` stable: define them outside the component or memoize them.
 *
 * It searches, filters, sorts and pages in the browser by default. For a large
 * table, pass `server` and return the matching page of `rows` from your API.
 */

import * as React from "react"
import {
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  useTable,
} from "@tanstack/react-table"
import {
  Columns3Icon,
  DownloadIcon,
  EllipsisIcon,
  ListFilterIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { DataGrid, DataGridContainer } from "@/components/data-grid/data-grid"
import { DataGridColumnHeader } from "@/components/data-grid/data-grid-column-header"
import { DataGridColumnVisibility } from "@/components/data-grid/data-grid-column-visibility"
import { DataGridPagination } from "@/components/data-grid/data-grid-pagination"
import { DataGridScrollArea } from "@/components/data-grid/data-grid-scroll-area"
import { DataGridTable, DataGridTableRowSelectAll } from "@/components/data-grid/data-grid-table"
import { type DataGridColumnDef, dataGridFeatures } from "@/components/data-grid/table-features"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

export interface ResourceColumn<TRow> {
  id: string
  header: string
  /** The plain value, used for sorting, search and export. */
  value: (row: TRow) => string | number | boolean | Date | null | undefined
  /** What the cell shows. Defaults to the value as text. */
  cell?: (row: TRow) => React.ReactNode
  align?: "start" | "end"
  /** Width in pixels. Defaults to 160. */
  width?: number
  sortable?: boolean
  /** Set to false for a column people can't hide, such as the name. */
  hideable?: boolean
  /** Starts hidden. A saved view can show it. */
  defaultHidden?: boolean
}

export interface ResourceFilter<TRow> {
  id: string
  label: string
  options: { value: string; label: string }[]
  /** The row's option value, or several, such as tags. */
  getValue: (row: TRow) => string | string[] | null | undefined
}

export interface ResourceTableState {
  search: string
  /** Chosen option values by filter id. Within a filter any may match; every filter must match. */
  filters: Record<string, string[]>
  sorting: { id: string; desc: boolean }[]
  hiddenColumns: string[]
}

export interface ResourceView {
  id: string
  name: string
  state: Partial<ResourceTableState>
  /** Built-in views can't be renamed, updated or deleted. */
  locked?: boolean
}

export interface ResourceBulkAction<TRow> {
  id: string
  label: string
  icon?: React.ReactNode
  destructive?: boolean
  /** Asks before running. Return the question, such as "Delete 3 contacts?". */
  confirm?: (rows: TRow[]) => { title: string; description?: string }
  /** Clears the selection when done. If the promise rejects, the error is shown and the selection stays. */
  onRun: (rows: TRow[]) => void | Promise<unknown>
}

export interface ResourceQuery extends Omit<ResourceTableState, "hiddenColumns"> {
  pageIndex: number
  pageSize: number
}

export interface ResourceTableProps<TRow extends object> extends Omit<
  React.ComponentProps<"section">,
  "title" | "children"
> {
  title: string
  description?: string
  rows: TRow[]
  columns: ResourceColumn<TRow>[]
  getRowId: (row: TRow) => string
  /** Names the row for screen readers. */
  getRowLabel: (row: TRow) => string
  filters?: ResourceFilter<TRow>[]
  views?: ResourceView[]
  /** Turns on saving. Gets the full list after someone adds, renames, updates or deletes a view. */
  onViewsChange?: (views: ResourceView[]) => void | Promise<unknown>
  bulkActions?: ResourceBulkAction<TRow>[]
  /** Buttons beside the title. */
  actions?: React.ReactNode
  /** Shown when there are no rows at all. */
  emptyState?: React.ReactNode
  searchPlaceholder?: string
  /** Lets the server search, filter, sort and page. `rows` is then the current page. */
  server?: {
    rowCount: number
    loading?: boolean
    /** Runs on mount and on every change; typing waits 300 ms. */
    onQueryChange: (query: ResourceQuery) => void
  }
  /** Replaces the built-in CSV. Set to false to hide the button. */
  onExport?: false | ((query: ResourceQuery) => void | Promise<unknown>)
  pageSize?: number
  pageSizes?: number[]
}

const ALL_VIEW: ResourceView = { id: "all", name: "All", state: {}, locked: true }

export function ResourceTable<TRow extends object>({
  title,
  description,
  rows,
  columns,
  getRowId,
  getRowLabel,
  filters = [],
  views = [],
  onViewsChange,
  bulkActions = [],
  actions,
  emptyState,
  searchPlaceholder = "Search",
  server,
  onExport,
  pageSize = 10,
  pageSizes = [10, 25, 50, 100],
  className,
  ...props
}: ResourceTableProps<TRow>) {
  const id = React.useId()
  const defaultHidden = React.useMemo(
    () => columns.filter((column) => column.defaultHidden).map((column) => column.id),
    [columns]
  )
  const resolve = (view: ResourceView): ResourceTableState => ({
    search: "",
    filters: {},
    sorting: [],
    hiddenColumns: defaultHidden,
    ...view.state,
  })

  const allViews = [ALL_VIEW, ...views]
  const [viewId, setViewId] = React.useState(ALL_VIEW.id)
  // A view that someone else deleted falls back to All.
  const view = allViews.find((item) => item.id === viewId) ?? ALL_VIEW
  const [state, setState] = React.useState(() => resolve(ALL_VIEW))
  const [pagination, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize })
  const [selection, setSelection] = React.useState<RowSelectionState>({})
  // Rows picked on earlier pages are no longer in `rows` when the server does the paging.
  const [picked, setPicked] = React.useState<Map<string, TRow>>(new Map())
  const [error, setError] = React.useState<string | null>(null)
  const [exporting, setExporting] = React.useState(false)

  const update = (change: Partial<ResourceTableState>) => {
    setState((current) => ({ ...current, ...change }))
    if (!("hiddenColumns" in change)) {
      setPagination((current) => ({ ...current, pageIndex: 0 }))
      // Never act on rows that the new search or filter has taken off the screen.
      if (!("sorting" in change)) setSelection({})
    }
  }
  const openView = (next: ResourceView) => {
    setViewId(next.id)
    update(resolve(next))
    setPagination((current) => ({ ...current, pageIndex: 0 }))
    setSelection({})
  }

  const query = state.search.trim().toLowerCase()
  const activeFilters = filters.filter((filter) => state.filters[filter.id]?.length)
  const serverMode = server !== undefined
  const visibleRows = React.useMemo(() => {
    if (serverMode) return rows
    return rows.filter((row) => {
      const matchesFilters = filters.every((filter) => {
        const wanted = state.filters[filter.id]
        if (!wanted?.length) return true
        const value = filter.getValue(row)
        return (Array.isArray(value) ? value : [value ?? ""]).some((item) => wanted.includes(item))
      })
      if (!matchesFilters || !query) return matchesFilters
      return columns.some((column) => toText(column.value(row)).toLowerCase().includes(query))
    })
  }, [serverMode, rows, filters, columns, state.filters, query])

  const selectable = bulkActions.length > 0
  const gridColumns = React.useMemo<DataGridColumnDef<TRow>[]>(
    () => [
      ...(selectable
        ? [
            {
              id: "select",
              size: 44,
              enableSorting: false,
              enableHiding: false,
              header: () => <DataGridTableRowSelectAll />,
              meta: { cellClassName: "px-4 py-2" },
              cell: ({ row }) => (
                <Checkbox
                  aria-label={`Select ${getRowLabel(row.original)}`}
                  checked={row.getIsSelected()}
                  className="align-[inherit]"
                  onCheckedChange={(checked) => row.toggleSelected(checked)}
                />
              ),
            } satisfies DataGridColumnDef<TRow>,
          ]
        : []),
      ...columns.map(
        (column): DataGridColumnDef<TRow> => ({
          id: column.id,
          accessorFn: (row) => sortValue(column.value(row)),
          size: column.width ?? 160,
          enableSorting: column.sortable ?? true,
          enableHiding: column.hideable ?? true,
          sortUndefined: "last",
          header: ({ column: gridColumn }) => (
            <DataGridColumnHeader
              className={column.align === "end" ? "ms-0 -me-2" : undefined}
              column={gridColumn}
              title={column.header}
            />
          ),
          cell: ({ row }) =>
            column.cell
              ? column.cell(row.original)
              : toText(column.value(row.original)) || <None />,
          meta: {
            headerTitle: column.header,
            headerClassName: column.align === "end" ? "[&>div]:justify-end" : undefined,
            cellClassName: cn("px-4 py-2", column.align === "end" && "text-end tabular-nums"),
          },
        })
      ),
    ],
    [columns, selectable, getRowLabel]
  )

  const columnVisibility = React.useMemo<ColumnVisibilityState>(
    () => Object.fromEntries(state.hiddenColumns.map((columnId) => [columnId, false])),
    [state.hiddenColumns]
  )
  const rowCount = server ? server.rowCount : visibleRows.length
  const table = useTable({
    features: dataGridFeatures,
    data: visibleRows,
    columns: gridColumns,
    getRowId,
    rowCount: server?.rowCount,
    manualPagination: serverMode,
    manualSorting: serverMode,
    manualFiltering: true,
    autoResetPageIndex: false,
    state: {
      pagination,
      sorting: state.sorting as SortingState,
      columnVisibility,
      rowSelection: selection,
      columnFilters: NO_FILTERS,
    },
    onPaginationChange: setPagination,
    onSortingChange: (change) =>
      update({ sorting: typeof change === "function" ? change(state.sorting) : change }),
    onColumnVisibilityChange: (change) => {
      const next = typeof change === "function" ? change(columnVisibility) : change
      update({ hiddenColumns: columns.map((c) => c.id).filter((key) => next[key] === false) })
    },
    onRowSelectionChange: (change) => {
      const next = typeof change === "function" ? change(selection) : change
      setSelection(next)
      setPicked((current) => {
        const known = new Map(rows.map((row) => [getRowId(row), row]))
        const entries = Object.keys(next).flatMap((key) => {
          const row = known.get(key) ?? current.get(key)
          return row ? [[key, row] as const] : []
        })
        return new Map(entries)
      })
    },
  })

  // Deleting rows can leave the reader on a page that no longer exists.
  const lastPage = Math.max(0, Math.ceil(rowCount / pagination.pageSize) - 1)
  if (pagination.pageIndex > lastPage && !server?.loading) {
    setPagination({ ...pagination, pageIndex: lastPage })
  }

  const current = new Map(rows.map((row) => [getRowId(row), row]))
  const selectedRows = Object.keys(selection).flatMap((key) => {
    const row = current.get(key) ?? (serverMode ? picked.get(key) : undefined)
    return row ? [row] : []
  })

  const request: ResourceQuery = {
    search: state.search.trim(),
    filters: state.filters,
    sorting: state.sorting,
    ...pagination,
  }
  useServerQuery(request, server?.onQueryChange)

  const exportRows = async () => {
    if (onExport === false) return
    if (!onExport) {
      const shown = columns.filter((column) => !state.hiddenColumns.includes(column.id))
      const sorted = table.getPrePaginatedRowModel().rows.map((row) => row.original)
      downloadCsv(title, shown, sorted)
      return
    }
    setExporting(true)
    setError(null)
    try {
      await onExport(request)
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setExporting(false)
    }
  }

  const changed = !sameState(state, resolve(view))
  const filtered = query !== "" || activeFilters.length > 0
  const noRows = !filtered && rowCount === 0 && !server?.loading

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("@container flex w-full min-w-0 flex-col gap-4", className)}
      data-bcn="resource-table"
      data-slot="resource-table"
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg/6 font-semibold" id={`${id}-title`}>
            {title}
          </h2>
          {description ? <p className="text-sm/5 text-muted-foreground">{description}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onExport === false || noRows ? null : (
            <Button loading={exporting} onClick={() => void exportRows()} variant="outline">
              <DownloadIcon aria-hidden />
              Export
            </Button>
          )}
          {actions}
        </div>
      </header>

      {views.length || onViewsChange ? (
        <ViewBar
          changed={changed}
          onChange={onViewsChange}
          onError={setError}
          onOpen={openView}
          state={state}
          view={view}
          views={allViews}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-full @2xl:w-64">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={`Search ${title.toLowerCase()}`}
            onChange={(event) => update({ search: event.target.value })}
            placeholder={searchPlaceholder}
            type="search"
            value={state.search}
          />
        </InputGroup>
        {filters.map((filter) => (
          <FilterMenu
            filter={filter}
            key={filter.id}
            onChange={(values) => update({ filters: withFilter(state.filters, filter.id, values) })}
            values={state.filters[filter.id] ?? []}
          />
        ))}
        {filtered ? (
          <Button onClick={() => update({ search: "", filters: {} })} variant="ghost">
            Clear
          </Button>
        ) : null}
        <DataGridColumnVisibility
          table={table}
          trigger={
            <Button aria-label="Choose columns" className="ms-auto" size="icon" variant="outline">
              <Columns3Icon aria-hidden />
            </Button>
          }
        />
      </div>

      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {filtered && !server?.loading ? `${rowCount} ${rowCount === 1 ? "result" : "results"}` : ""}
      </p>

      {selectedRows.length ? (
        <BulkBar
          actions={bulkActions}
          onClear={() => setSelection({})}
          onError={setError}
          rows={selectedRows}
        />
      ) : null}

      <DataGrid
        emptyMessage={
          noRows ? (
            (emptyState ?? "Nothing here yet.")
          ) : (
            <span className="flex flex-col items-center gap-3 py-8">
              Nothing matches your search and filters.
              <Button
                onClick={() => update({ search: "", filters: {} })}
                size="sm"
                variant="outline"
              >
                Show everything
              </Button>
            </span>
          )
        }
        isLoading={Boolean(server?.loading && rows.length === 0)}
        recordCount={rowCount}
        table={table}
        tableLayout={{ width: "auto" }}
      >
        <DataGridContainer
          className={cn("transition-opacity", server?.loading && rows.length > 0 && "opacity-60")}
        >
          <DataGridScrollArea>
            <DataGridTable />
          </DataGridScrollArea>
        </DataGridContainer>
        {rowCount > Math.min(pageSize, ...pageSizes) ? (
          <DataGridPagination sizes={pageSizes} />
        ) : null}
      </DataGrid>
    </section>
  )
}

const NO_FILTERS: ColumnFiltersState = []

function None() {
  return (
    <>
      <span aria-hidden className="text-muted-foreground">
        –
      </span>
      <span className="sr-only">None</span>
    </>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Filters
 * -----------------------------------------------------------------------------------------------*/

interface FilterMenuProps {
  filter: { label: string; options: { value: string; label: string }[] }
  values: string[]
  onChange: (values: string[]) => void
}

function FilterMenu({ filter, values, onChange }: FilterMenuProps) {
  const chosen = filter.options.filter((option) => values.includes(option.value))
  return (
    <DropdownMenu data-bcn="resource-table">
      <DropdownMenuTrigger render={<Button className="max-w-full" variant="outline" />}>
        <ListFilterIcon aria-hidden />
        {filter.label}
        {chosen.length ? (
          <Badge className="min-w-0" variant="secondary">
            <span className="truncate">
              {chosen.length === 1 ? chosen[0].label : `${chosen.length} selected`}
            </span>
          </Badge>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        {filter.options.map((option) => (
          <DropdownMenuCheckboxItem
            checked={values.includes(option.value)}
            closeOnClick={false}
            key={option.value}
            onCheckedChange={(checked) =>
              onChange(
                checked
                  ? [...values, option.value]
                  : values.filter((value) => value !== option.value)
              )
            }
          >
            {option.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function withFilter(filters: Record<string, string[]>, id: string, values: string[]) {
  const next = { ...filters, [id]: values }
  if (!values.length) delete next[id]
  return next
}

/* -------------------------------------------------------------------------------------------------
 * Saved views
 * -----------------------------------------------------------------------------------------------*/

interface ViewBarProps {
  views: ResourceView[]
  view: ResourceView
  state: ResourceTableState
  changed: boolean
  onOpen: (view: ResourceView) => void
  onChange?: (views: ResourceView[]) => void | Promise<unknown>
  onError: (message: string | null) => void
}

function ViewBar({ views, view, state, changed, onOpen, onChange, onError }: ViewBarProps) {
  const [naming, setNaming] = React.useState<"new" | "rename" | null>(null)
  const custom = views.filter((item) => item.id !== ALL_VIEW.id)

  const save = async (next: ResourceView[], open?: ResourceView) => {
    onError(null)
    try {
      await onChange?.(next)
      if (open) onOpen(open)
    } catch (cause) {
      onError(messageOf(cause))
      throw cause
    }
  }
  const run = (next: ResourceView[], open?: ResourceView) => void save(next, open).catch(() => {})

  return (
    <div
      data-bcn="resource-table"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-border"
    >
      <div aria-label="Views" className="-mb-px flex min-w-0 overflow-x-auto" role="group">
        {views.map((item) => (
          <button
            aria-pressed={item.id === view.id}
            className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 border-b-2 border-transparent px-3 text-sm/5 font-medium text-muted-foreground outline-none focus-visible:rounded-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:border-primary aria-pressed:text-foreground pointer-coarse:min-h-11 [@media(hover:hover)]:hover:text-foreground"
            key={item.id}
            onClick={() => onOpen(item)}
            type="button"
          >
            {item.name}
            {item.id === view.id && changed ? (
              <>
                <span aria-hidden className="size-1.5 rounded-full bg-primary" />
                <span className="sr-only">(changed)</span>
              </>
            ) : null}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1 pb-1.5">
        {changed ? (
          <>
            <Button onClick={() => onOpen(view)} size="sm" variant="ghost">
              Reset
            </Button>
            {onChange && !view.locked ? (
              <Button
                onClick={() => {
                  const updated = { ...view, state }
                  run(
                    custom.map((item) => (item.id === view.id ? updated : item)),
                    updated
                  )
                }}
                size="sm"
                variant="outline"
              >
                Update view
              </Button>
            ) : null}
            {onChange ? (
              <Button onClick={() => setNaming("new")} size="sm" variant="outline">
                Save as view
              </Button>
            ) : null}
          </>
        ) : null}
        {onChange && !view.locked ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button aria-label={`Options for ${view.name}`} size="icon-sm" variant="ghost" />
              }
            >
              <EllipsisIcon aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setNaming("rename")}>Rename view</DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  run(
                    custom.filter((item) => item.id !== view.id),
                    ALL_VIEW
                  )
                }
                variant="destructive"
              >
                Delete view
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      <ViewNameDialog
        defaultName={naming === "rename" ? view.name : ""}
        key={naming ?? "closed"}
        onClose={() => setNaming(null)}
        onSave={(name) => {
          if (naming === "rename") {
            return save(custom.map((item) => (item.id === view.id ? { ...item, name } : item)))
          }
          const created = { id: crypto.randomUUID(), name, state }
          return save([...custom, created], created)
        }}
        open={naming !== null}
        taken={views.filter((item) => naming === "new" || item.id !== view.id).map((v) => v.name)}
        title={naming === "rename" ? "Rename view" : "Save as view"}
      />
    </div>
  )
}

interface ViewNameDialogProps {
  open: boolean
  title: string
  defaultName: string
  taken: string[]
  onSave: (name: string) => Promise<unknown>
  onClose: () => void
}

function ViewNameDialog({ open, title, defaultName, taken, onSave, onClose }: ViewNameDialogProps) {
  const id = React.useId()
  const [name, setName] = React.useState(defaultName)
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const submit = async () => {
    const next = name.trim()
    if (!next) return setError("Enter a name.")
    if (taken.some((item) => item.toLowerCase() === next.toLowerCase()))
      return setError("There is already a view with this name.")
    setBusy(true)
    try {
      await onSave(next)
      onClose()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      data-bcn="resource-table"
      onOpenChange={(next) => !next && !busy && onClose()}
      open={open}
    >
      <DialogContent>
        <form
          className="contents"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            // React also bubbles this out of the portal, into any form around the table.
            event.stopPropagation()
            void submit()
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-1.5 pb-1">
            <label className="text-sm/5 font-medium" htmlFor={`${id}-name`}>
              Name
            </label>
            <Input
              aria-describedby={error ? `${id}-error` : undefined}
              aria-invalid={error ? true : undefined}
              autoComplete="off"
              id={`${id}-name`}
              maxLength={40}
              onChange={(event) => {
                setName(event.target.value)
                setError(null)
              }}
              value={name}
            />
            {error ? (
              <p className="text-xs/4.5 text-destructive" id={`${id}-error`} role="alert">
                {error}
              </p>
            ) : null}
          </DialogBody>
          <DialogFooter>
            <Button disabled={busy} onClick={onClose} variant="outline">
              Cancel
            </Button>
            <Button loading={busy} type="submit">
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Bulk actions
 * -----------------------------------------------------------------------------------------------*/

interface BulkBarProps<TRow> {
  rows: TRow[]
  actions: ResourceBulkAction<TRow>[]
  onClear: () => void
  onError: (message: string | null) => void
}

function BulkBar<TRow>({ rows, actions, onClear, onError }: BulkBarProps<TRow>) {
  const [running, setRunning] = React.useState<string | null>(null)
  const [asking, setAsking] = React.useState<ResourceBulkAction<TRow> | null>(null)
  // Keeps the question in place while the dialog animates out.
  const [asked, setAsked] = React.useState(asking)
  if (asking && asking !== asked) setAsked(asking)
  const question = asked?.confirm?.(rows)

  const run = async (action: ResourceBulkAction<TRow>) => {
    setRunning(action.id)
    onError(null)
    try {
      await action.onRun(rows)
      onClear()
    } catch (cause) {
      onError(messageOf(cause))
    } finally {
      setRunning(null)
      setAsking(null)
    }
  }

  return (
    <div
      data-bcn="resource-table"
      aria-label="Actions for the selected rows"
      className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/50 p-2 ps-3"
      role="group"
    >
      <p aria-live="polite" className="me-auto text-sm/5 font-medium tabular-nums">
        {rows.length} selected
      </p>
      {actions.map((action) => (
        <Button
          className={cn(action.destructive && "text-destructive")}
          disabled={running !== null && running !== action.id}
          key={action.id}
          loading={running === action.id}
          onClick={() => (action.confirm ? setAsking(action) : void run(action))}
          size="sm"
          variant="outline"
        >
          {action.icon}
          {action.label}
        </Button>
      ))}
      <Button aria-label="Clear selection" onClick={onClear} size="icon-sm" variant="ghost">
        <XIcon aria-hidden />
      </Button>
      <AlertDialog
        onOpenChange={(next) => !next && running === null && setAsking(null)}
        open={asking !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{question?.title}</AlertDialogTitle>
            {question?.description ? (
              <AlertDialogDescription>{question.description}</AlertDialogDescription>
            ) : null}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={running !== null}>Cancel</AlertDialogCancel>
            <Button
              loading={running !== null}
              onClick={() => asking && void run(asking)}
              variant={asked?.destructive ? "destructive" : "default"}
            >
              {asked?.label}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------------------------*/

function useServerQuery(query: ResourceQuery, onChange?: (query: ResourceQuery) => void) {
  const latest = React.useRef({ query, onChange })
  React.useEffect(() => {
    latest.current = { query, onChange }
  })
  const enabled = onChange !== undefined
  const key = JSON.stringify(query)
  const lastSearch = React.useRef(query.search)
  React.useEffect(() => {
    if (!enabled) return
    const typing = lastSearch.current !== latest.current.query.search
    const timer = setTimeout(
      () => {
        lastSearch.current = latest.current.query.search
        latest.current.onChange?.(latest.current.query)
      },
      typing ? 300 : 0
    )
    return () => clearTimeout(timer)
  }, [enabled, key])
}

function sameState(a: ResourceTableState, b: ResourceTableState) {
  const normal = (state: ResourceTableState) =>
    JSON.stringify([
      state.search.trim(),
      Object.entries(state.filters)
        .filter(([, values]) => values.length)
        .map(([key, values]) => [key, [...values].sort()])
        .sort(([left], [right]) => (String(left) < String(right) ? -1 : 1)),
      state.sorting.map(({ id, desc }) => [id, desc]),
      [...state.hiddenColumns].sort(),
    ])
  return normal(a) === normal(b)
}

type CellValue = string | number | boolean | Date | null | undefined

/** Empty values become undefined, which always sorts last. */
function sortValue(value: CellValue) {
  return value === null || value === "" ? undefined : value
}

function toText(value: CellValue) {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === "boolean") return value ? "Yes" : "No"
  return String(value)
}

function downloadCsv<TRow>(title: string, columns: ResourceColumn<TRow>[], rows: TRow[]) {
  const escape = (value: CellValue) => {
    // A spreadsheet would run text that starts like a formula. Numbers are safe as they are.
    const text = toText(value)
    const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
  }
  const lines = [
    columns.map((column) => escape(column.header)),
    ...rows.map((row) => columns.map((column) => escape(column.value(row)))),
  ]
  const csv = `\uFEFF${lines.map((line) => line.join(",")).join("\r\n")}`
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = `${title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}
