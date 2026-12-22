/*! @license MIT | baseui-cn/data-grid-table | https://baseui-cn.com */
"use client"

import {
  type ComponentProps,
  type CSSProperties,
  Fragment,
  memo,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"
import { canSkipDataGridBodyRender, DataGridBodySnapshot, getColumnHeaderLabel, type DataGridContextProps, useDataGrid } from "@/components/data-grid/data-grid"
import { getDataGridVisibleColumns } from "./data-grid-utils"
import {
  flexRender,
  type RowData,
} from "@tanstack/react-table"
import type {
  DataGridCell,
  DataGridColumn,
  DataGridHeader,
  DataGridHeaderGroup,
  DataGridRow,
  DataGridTable as DataGridTableInstance,
} from "@/components/data-grid/table-features"
import { cva } from "class-variance-authority"
import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon, PinIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

const headerCellSpacingVariants = cva("", {
  variants: {
    size: {
      dense: "px-2.5 h-7",
      default: "px-4 h-9",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

const bodyCellSpacingVariants = cva("", {
  variants: {
    size: {
      dense: "px-2.5 py-2",
      default: "px-0 py-0",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

const footerCellSpacingVariants = cva("", {
  variants: {
    size: {
      dense: "px-2.5 py-2",
      default: "px-4 py-2.5",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

function getPinningStyles<TData extends RowData>(column: DataGridColumn<TData>): CSSProperties {
  const isPinned = column.getIsPinned()

  return {
    insetInlineStart: isPinned === "start" ? `${column.getStart("start")}px` : undefined,
    insetInlineEnd: isPinned === "end" ? `${column.getAfter("end")}px` : undefined,
    position: isPinned ? "sticky" : "relative",
    width: column.getSize(),
    zIndex: isPinned ? 1 : 0,
  }
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return

  if (typeof ref === "function") {
    ref(value)
    return
  }

  ;(ref as { current: T | null }).current = value
}

type DataGridResizeStartEvent = ReactMouseEvent<HTMLDivElement> | ReactTouchEvent<HTMLDivElement>

type DataGridResizeDocumentEvent = globalThis.MouseEvent | globalThis.TouchEvent

function isDataGridTouchEvent(
  event: DataGridResizeStartEvent | DataGridResizeDocumentEvent
): event is ReactTouchEvent<HTMLDivElement> | globalThis.TouchEvent {
  return "touches" in event
}

function getDataGridResizeEventClientX(
  event: DataGridResizeStartEvent | DataGridResizeDocumentEvent
) {
  if (isDataGridTouchEvent(event)) {
    return event.touches[0]?.clientX ?? event.changedTouches[0]?.clientX
  }

  return event.clientX
}

function startDataGridColumnResize<
  THeaderData extends RowData,
  TTableData extends RowData,
>(
  event: DataGridResizeStartEvent,
  header: DataGridHeader<THeaderData, unknown>,
  table: DataGridTableInstance<TTableData>,
  mode: "onEnd" | "onChange"
) {
  const column = table.getColumn(header.column.id)

  if (!column || !column.getCanResize()) return
  if (isDataGridTouchEvent(event) && event.touches.length > 1) return

  event.persist?.()

  const ownerDocument = event.currentTarget.ownerDocument
  const previousBodyCursor = ownerDocument.body.style.cursor
  const previousDocumentCursor = ownerDocument.documentElement.style.cursor
  const startSize = header.getSize()
  const dragStartClientX = getDataGridResizeEventClientX(event)
  const headerCell = event.currentTarget.closest("th")
  const headerRect = headerCell?.getBoundingClientRect()
  const startOffset =
    headerRect &&
    Number.isFinite(
      table.options.columnResizeDirection === "rtl" ? headerRect.left : headerRect.right
    )
      ? table.options.columnResizeDirection === "rtl"
        ? headerRect.left
        : headerRect.right
      : dragStartClientX

  if (typeof dragStartClientX !== "number" || typeof startOffset !== "number") {
    return
  }

  ownerDocument.body.style.cursor = "col-resize"
  ownerDocument.documentElement.style.cursor = "col-resize"

  const columnSizingStart = header
    .getLeafHeaders()
    .map((leafHeader) => [leafHeader.column.id, leafHeader.column.getSize()] as [string, number])
  const directionMultiplier = table.options.columnResizeDirection === "rtl" ? -1 : 1

  const updateOffset = (clientXPos?: number, commit = false) => {
    if (typeof clientXPos !== "number") return

    const nextColumnSizing: Record<string, number> = {}
    const deltaOffset = (clientXPos - dragStartClientX) * directionMultiplier
    const deltaPercentage = Math.max(deltaOffset / startSize, -0.999999)

    columnSizingStart.forEach(([columnId, headerSize]) => {
      nextColumnSizing[columnId] =
        Math.round(Math.max(headerSize + headerSize * deltaPercentage, 0) * 100) / 100
    })

    table.setColumnResizing((old) => ({
      ...old,
      startOffset,
      startSize,
      deltaOffset,
      deltaPercentage,
      columnSizingStart,
      isResizingColumn: column.id,
    }))

    if (commit || mode === "onChange") {
      table.setColumnSizing((old) => ({
        ...old,
        ...nextColumnSizing,
      }))
    }
  }

  const endResize = (clientXPos?: number, commit = true) => {
    if (commit) updateOffset(clientXPos, true)
    table.setColumnResizing((old) => ({
      ...old,
      isResizingColumn: false,
      startOffset: null,
      startSize: null,
      deltaOffset: null,
      deltaPercentage: null,
      columnSizingStart: [],
    }))
    ownerDocument.body.style.cursor = previousBodyCursor
    ownerDocument.documentElement.style.cursor = previousDocumentCursor
  }

  const mouseMoveHandler = (moveEvent: globalThis.MouseEvent) => {
    updateOffset(moveEvent.clientX)
  }
  const mouseUpHandler = (upEvent: globalThis.MouseEvent) => {
    ownerDocument.removeEventListener("mousemove", mouseMoveHandler)
    ownerDocument.removeEventListener("mouseup", mouseUpHandler)
    endResize(upEvent.clientX)
  }
  const touchMoveHandler = (moveEvent: globalThis.TouchEvent) => {
    if (moveEvent.cancelable) {
      moveEvent.preventDefault()
      moveEvent.stopPropagation()
    }

    updateOffset(getDataGridResizeEventClientX(moveEvent))
  }
  const touchEndHandler = (endEvent: globalThis.TouchEvent) => {
    ownerDocument.removeEventListener("touchmove", touchMoveHandler)
    ownerDocument.removeEventListener("touchend", touchEndHandler)
    ownerDocument.removeEventListener("touchcancel", touchCancelHandler)

    if (endEvent.cancelable) {
      endEvent.preventDefault()
      endEvent.stopPropagation()
    }

    endResize(getDataGridResizeEventClientX(endEvent))
  }
  const touchCancelHandler = () => {
    ownerDocument.removeEventListener("touchmove", touchMoveHandler)
    ownerDocument.removeEventListener("touchend", touchEndHandler)
    ownerDocument.removeEventListener("touchcancel", touchCancelHandler)
    endResize(undefined, false)
  }

  const passiveIfSupported = { passive: false } as const

  if (isDataGridTouchEvent(event)) {
    ownerDocument.addEventListener("touchmove", touchMoveHandler, passiveIfSupported)
    ownerDocument.addEventListener("touchend", touchEndHandler, passiveIfSupported)
    ownerDocument.addEventListener("touchcancel", touchCancelHandler, passiveIfSupported)
  } else {
    ownerDocument.addEventListener("mousemove", mouseMoveHandler, passiveIfSupported)
    ownerDocument.addEventListener("mouseup", mouseUpHandler, passiveIfSupported)
  }

  table.setColumnResizing((old) => ({
    ...old,
    startOffset,
    startSize,
    deltaOffset: 0,
    deltaPercentage: 0,
    columnSizingStart,
    isResizingColumn: column.id,
  }))
}

type DataGridTablePinnedBoundary = "top" | "bottom"

function getDataGridTableRowSections<TData extends RowData>(
  table: DataGridTableInstance<TData>,
  rowsPinnable?: boolean
) {
  if (!rowsPinnable) {
    return {
      topRows: [] as DataGridRow<TData>[],
      centerRows: table.getRowModel().rows as DataGridRow<TData>[],
      bottomRows: [] as DataGridRow<TData>[],
    }
  }

  return {
    topRows: table.getTopRows() as DataGridRow<TData>[],
    centerRows: table.getCenterRows() as DataGridRow<TData>[],
    bottomRows: table.getBottomRows() as DataGridRow<TData>[],
  }
}

function getDataGridTableResolvedRows<TData extends RowData>(
  table: DataGridTableInstance<TData>,
  rowsPinnable?: boolean
) {
  const { topRows, centerRows, bottomRows } = getDataGridTableRowSections(table, rowsPinnable)
  const resolvedRows: Array<{
    row: DataGridRow<TData>
    pinnedBoundary?: DataGridTablePinnedBoundary
  }> = []

  topRows.forEach((row, index) => {
    resolvedRows.push({
      row,
      pinnedBoundary:
        index === topRows.length - 1 && (centerRows.length > 0 || bottomRows.length > 0)
          ? "top"
          : undefined,
    })
  })

  centerRows.forEach((row) => {
    resolvedRows.push({ row })
  })

  bottomRows.forEach((row, index) => {
    resolvedRows.push({
      row,
      pinnedBoundary:
        index === 0 && (centerRows.length > 0 || topRows.length > 0) ? "bottom" : undefined,
    })
  })

  return resolvedRows
}

function DataGridTableFillCol() {
  const { props } = useDataGrid()

  if (!props.tableLayout?.columnsResizable) return null

  return (
    <col
      data-bcn="data-grid-table"
      data-slot="data-grid-table-fill-col"
      style={{ width: "var(--data-grid-fill-size, 0px)" }}
    />
  )
}

function DataGridTableFillHeadCell() {
  const { props } = useDataGrid()

  if (!props.tableLayout?.columnsResizable) return null

  return (
    <th
      aria-hidden="true"
      data-bcn="data-grid-table"
      data-slot="data-grid-table-fill-head-cell"
      style={{ width: "var(--data-grid-fill-size, 0px)" }}
      className="p-0"
    />
  )
}

function DataGridTableFillBodyCell() {
  const { props } = useDataGrid()

  if (!props.tableLayout?.columnsResizable) return null

  return (
    <td
      aria-hidden="true"
      data-bcn="data-grid-table"
      data-slot="data-grid-table-fill-body-cell"
      style={{ width: "var(--data-grid-fill-size, 0px)" }}
      className="p-0"
    />
  )
}

function DataGridTableFillFootCell() {
  const { props } = useDataGrid()

  if (!props.tableLayout?.columnsResizable) return null

  return (
    <td
      aria-hidden="true"
      data-bcn="data-grid-table"
      data-slot="data-grid-table-fill-foot-cell"
      style={{ width: "var(--data-grid-fill-size, 0px)" }}
      className="border-t p-0"
    />
  )
}

function DataGridTableBase({ children, rowCount }: { children: ReactNode; rowCount?: number }) {
  const { props, table } = useDataGrid()
  const visibleColumns = getDataGridVisibleColumns(table)
  const headers = table.getFlatHeaders()

  /**
   * Compute column widths as CSS custom properties once upfront (memoized).
   * Cells reference these via calc(var(--col-X-size) * 1px) so the browser
   * handles width propagation without per-cell getSize() calls or React
   * re-renders of the body.
   */
  const columnSizeVars = useMemo(() => {
    if (!props.tableLayout?.columnsResizable) return undefined
    const colSizes: Record<string, number> = {}
    for (let i = 0; i < headers.length; i++) {
      const header = headers[i]!
      colSizes[`--header-${header.id}-size`] = header.getSize()
      colSizes[`--col-${header.column.id}-size`] = header.column.getSize()
    }
    return colSizes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    props.tableLayout?.columnsResizable,
    table.store.state.columnSizing,
    headers,
  ])

  return (
    <table
      aria-rowcount={rowCount}
      data-bcn="data-grid-table"
      data-slot="data-grid-table"
      className={cn(
        "text-foreground text-sm caption-bottom text-left align-middle font-normal rtl:text-right [&_td:has([data-slot=data-grid-editable-cell])]:relative [&_:is(thead,tbody,tfoot,tr,th,td)]:border-border",
        props.tableLayout?.columnsResizable ? "min-w-0" : "w-full min-w-full",
        props.tableLayout?.width === "auto" ? "table-auto" : "table-fixed",
        !props.tableLayout?.columnsResizable && "",
        !props.tableLayout?.columnsDraggable && "border-separate border-spacing-0",
        props.tableClassNames?.base
      )}
      style={
        props.tableLayout?.columnsResizable
          ? {
              ...columnSizeVars,
              width: `calc(${table.getTotalSize()}px + var(--data-grid-fill-size, 0px))`,
            }
          : undefined
      }
    >
      <colgroup>
        {visibleColumns.map((column) => (
          <col
            key={column.id}
            style={
              props.tableLayout?.columnsResizable
                ? { width: `calc(var(--col-${column.id}-size) * 1px)` }
                : props.tableLayout?.width === "fixed"
                  ? { width: column.getSize() }
                  : undefined
            }
          />
        ))}
        <DataGridTableFillCol />
      </colgroup>
      {children}
    </table>
  )
}

function DataGridTableViewport({
  children,
  className,
  viewportRef,
  style,
}: {
  children: ReactNode
  className?: string
  viewportRef?: Ref<HTMLDivElement>
  style?: CSSProperties
}) {
  const grid = useDataGrid()
  const { props, table } = grid
  const [viewportElement, setViewportElement] = useState<HTMLDivElement | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const handleViewportRef = useCallback(
    (node: HTMLDivElement | null) => {
      setViewportElement(node)
      assignRef(viewportRef, node)
    },
    [viewportRef]
  )
  const fillWidth =
    props.tableLayout?.columnsResizable && containerWidth > 0
      ? Math.max(0, containerWidth - table.getTotalSize())
      : 0
  const pinnedWidth = getDataGridVisibleColumns(table).reduce((total, column) => total + (column.getIsPinned() ? column.getSize() : 0), 0)
  const pinningEnabled = containerWidth === 0 || pinnedWidth < containerWidth

  useEffect(() => {
    if (!viewportElement || (!props.tableLayout?.columnsResizable && !props.tableLayout?.columnsPinnable)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setContainerWidth(0)
      return
    }

    const scrollViewport =
      (viewportElement.closest('[data-slot="scroll-area-viewport"]') as HTMLElement | null) ??
      viewportElement.parentElement
    const measurementTarget = scrollViewport ?? viewportElement

    const syncContainerWidth = () => {
      setContainerWidth(measurementTarget.clientWidth)
    }

    syncContainerWidth()

    if (typeof ResizeObserver === "undefined") return

    const observer = new ResizeObserver(syncContainerWidth)
    observer.observe(measurementTarget)

    return () => {
      observer.disconnect()
    }
  }, [props.tableLayout?.columnsResizable, props.tableLayout?.columnsPinnable, viewportElement])

  return (
    <div
      data-bcn="data-grid-table"
      data-slot="data-grid-table-viewport"
      ref={handleViewportRef}
      className={cn("relative min-w-full align-top", className)}
      style={{
        ...(props.tableLayout?.columnsResizable
          ? {
              width: `calc(${table.getTotalSize()}px + var(--data-grid-fill-size, 0px))`,
              ["--data-grid-fill-size" as string]: `${fillWidth}px`,
            }
          : undefined),
        ...style,
      }}
    >
      <DataGridBodySnapshot value={{ ...grid, pinningEnabled }}>
        {children}
        <DataGridTableResizeIndicator viewportElement={viewportElement} />
      </DataGridBodySnapshot>
    </div>
  )
}

function DataGridTableHead({ children }: { children: ReactNode }) {
  const { props } = useDataGrid()

  return (
    <thead
      data-bcn="data-grid-table"
      className={cn(
        props.tableClassNames?.header,
        props.tableLayout?.headerSticky && props.tableClassNames?.headerSticky
      )}
    >
      {children}
    </thead>
  )
}

function DataGridTableHeadRow<TData extends RowData>({
  children,
  headerGroup,
  rowIndex,
}: {
  children: ReactNode
  headerGroup: DataGridHeaderGroup<TData>
  rowIndex?: number
}) {
  const { props } = useDataGrid()

  return (
    <tr
      data-bcn="data-grid-table"
      aria-rowindex={rowIndex}
      key={headerGroup.id}
      className={cn(
        "bg-muted",
        props.tableLayout?.headerBorder && "[&>th]:border-b",
        props.tableLayout?.cellBorder && "*:last:border-e-0",
        props.tableLayout?.stripped && "bg-transparent",
        props.tableLayout?.headerBackground === false && "bg-transparent",
        props.tableClassNames?.headerRow
      )}
    >
      {children}
      <DataGridTableFillHeadCell />
    </tr>
  )
}

function DataGridTableHeadRowCell<TData extends RowData>({
  children,
  header,
  dndRef,
  dndStyle,
}: {
  children: ReactNode
  header: DataGridHeader<TData, unknown>
  dndRef?: React.Ref<HTMLTableCellElement>
  dndStyle?: CSSProperties
}) {
  const { props, pinningEnabled } = useDataGrid()

  const { column } = header
  const isPinned = column.getIsPinned()
  const isLastStartPinned = isPinned === "start" && column.getIsLastColumn("start")
  const isFirstEndPinned = isPinned === "end" && column.getIsFirstColumn("end")
  const isLastVisibleColumn =
    column.getIndex() === header.getContext().table.getVisibleLeafColumns().length - 1
  const headerCellSpacing = headerCellSpacingVariants({
    size: props.tableLayout?.dense ? "dense" : "default",
  })
  const pinningStyles =
    props.tableLayout?.columnsPinnable && pinningEnabled !== false && column.getCanPin() ? getPinningStyles(column) : undefined

  return (
    <th
      data-bcn="data-grid-table"
      colSpan={header.colSpan}
      rowSpan={header.rowSpan}
      scope={header.subHeaders.length ? "colgroup" : "col"}
      aria-sort={column.getIsSorted() === "asc" ? "ascending" : column.getIsSorted() === "desc" ? "descending" : undefined}
      key={header.id}
      ref={dndRef}
      style={{
        ...(props.tableLayout?.width === "fixed" &&
          !props.tableLayout?.columnsResizable && {
            width: header.getSize(),
          }),
        ...pinningStyles,
        ...(props.tableLayout?.columnsResizable && {
          width: `calc(var(--header-${header.id}-size) * 1px)`,
        }),
        ...(dndStyle ? dndStyle : null),
        ...(pinningStyles &&
          isPinned && {
            insetInlineStart: pinningStyles.insetInlineStart,
            insetInlineEnd: pinningStyles.insetInlineEnd,
            position: pinningStyles.position,
            zIndex: Math.max(
              1,
              typeof dndStyle?.zIndex === "number" ? dndStyle.zIndex : 0
            ),
          }),
      }}
      data-pinned={isPinned || undefined}
      data-last-col={isLastStartPinned ? "start" : isFirstEndPinned ? "end" : undefined}
      className={cn(
        "text-muted-foreground h-10 relative text-left align-middle font-normal rtl:text-right [&:has([role=checkbox])]:pe-0",
        headerCellSpacing,
        props.tableLayout?.cellBorder && "border-e",
        props.tableLayout?.columnsResizable && column.getCanResize() && "overflow-visible",
        props.tableLayout?.columnsResizable &&
          column.getCanResize() &&
          isLastVisibleColumn &&
          "pe-8",
        props.tableLayout?.columnsPinnable &&
          column.getCanPin() &&
          "[&[data-pinned][data-last-col]]:border-border data-pinned:bg-muted [&:not([data-pinned]):has(+[data-pinned])_div.cursor-col-resize:last-child]:opacity-0 [&[data-last-col=start]_div.cursor-col-resize:last-child]:opacity-0 [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end]:last-child_div.cursor-col-resize:last-child]:opacity-0 [&[data-pinned=end][data-last-col=end]]:border-s!",
        header.column.columnDef.meta?.headerClassName,
        column.getIndex() === 0 || column.getIndex() === (header.headerGroup?.headers.length ?? 0) - 1
          ? props.tableClassNames?.edgeCell
          : ""
      )}
    >
      {children}
    </th>
  )
}

function DataGridTableHeadRowCellResize<TData extends RowData>({
  header,
}: {
  header: DataGridHeader<TData, unknown>
}) {
  const { props, table } = useDataGrid()
  const { column } = header
  const isLastVisibleColumn =
    column.getIndex() === header.getContext().table.getVisibleLeafColumns().length - 1
  const isResizeModeOnEnd =
    (props.tableLayout?.columnsResizeMode ?? "onEnd") === "onEnd"

  const handleMouseDown = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()

    startDataGridColumnResize(event, header, table, isResizeModeOnEnd ? "onEnd" : "onChange")
  }

  const handleTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()

    startDataGridColumnResize(event, header, table, isResizeModeOnEnd ? "onEnd" : "onChange")
  }

  return (
    <div
      data-bcn="data-grid-table"
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${getColumnHeaderLabel(column)} column`}
      aria-valuenow={Math.round(column.getSize())}
      aria-valuemin={column.columnDef.minSize ?? 20}
      aria-valuemax={column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER}
      tabIndex={0}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End", "Enter"].includes(event.key)) return
        event.preventDefault()
        event.stopPropagation()
        if (event.key === "Enter") { column.resetSize(); return }
        const direction = table.options.columnResizeDirection === "rtl" ? -1 : 1
        const delta = (event.key === "ArrowRight" ? 1 : -1) * direction * (event.shiftKey ? 50 : 10)
        const min = column.columnDef.minSize ?? 20
        const max = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER
        const size = event.key === "Home" ? min : event.key === "End" ? max : column.getSize() + delta
        table.setColumnSizing((current) => ({ ...current, [column.id]: Math.max(min, Math.min(max, size)) }))
      }}
      {...{
        onDoubleClick: () => column.resetSize(),
        onMouseDown: handleMouseDown,
        onTouchStart: handleTouchStart,
        className: cn(
          "absolute top-0 h-full cursor-col-resize user-select-none touch-none z-10 flex",
          isLastVisibleColumn
            ? "end-0 w-5 justify-end before:hidden"
            : "-end-2 w-5 justify-center before:absolute before:inset-y-0 before:w-px before:-translate-x-px before:bg-border",
          column.getIsResizing() &&
            (isResizeModeOnEnd
              ? "opacity-100"
              : isLastVisibleColumn
                ? "before:absolute before:end-0 before:block before:inset-y-0 before:w-0.5 before:bg-primary opacity-100"
                : "before:block before:bg-primary before:w-0.5 opacity-100")
        ),
      }}
    />
  )
}

function DataGridTableResizeIndicator({
  viewportElement,
}: {
  viewportElement: HTMLDivElement | null
}) {
  const { props, table } = useDataGrid()
  const columnResizing = table.store.state.columnResizing
  const resizingColumnId = columnResizing.isResizingColumn
  const resizeMode = props.tableLayout?.columnsResizeMode ?? table.options.columnResizeMode

  if (!props.tableLayout?.columnsResizable || resizeMode !== "onEnd" || !resizingColumnId) {
    return null
  }

  const resizingHeader = table
    .getFlatHeaders()
    .find((header) => header.column.id === resizingColumnId || header.id === resizingColumnId)

  if (!resizingHeader) return null

  const deltaOffset = columnResizing.deltaOffset ?? 0
  const headerHeight =
    viewportElement?.querySelector('[data-slot="data-grid-table"] thead')?.getBoundingClientRect()
      .height ?? 0
  const indicatorLeft =
    typeof columnResizing.startOffset === "number" && viewportElement
      ? columnResizing.startOffset - viewportElement.getBoundingClientRect().left
      : resizingHeader.getStart() + resizingHeader.getSize()

  return (
    <div
      data-bcn="data-grid-table"
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 z-20"
      style={{
        left: indicatorLeft,
        transform: `translateX(${deltaOffset}px)`,
      }}
    >
      <div className="bg-primary/85 absolute inset-y-0 left-0 w-px -translate-x-1/2" />
      <div
        className="bg-primary absolute top-0 left-0 -translate-x-1/2 rounded-b-sm shadow-xs"
        style={{
          width: 5,
          height: Math.max(headerHeight, 6),
        }}
      />
    </div>
  )
}

function DataGridTableRowSpacer() {
  return <tbody data-bcn="data-grid-table" aria-hidden="true" className="h-2"></tbody>
}

function DataGridTableBody({ children }: { children: ReactNode }) {
  const { props } = useDataGrid()

  return (
    <tbody
      data-bcn="data-grid-table"
      className={cn(
        "[&_tr:last-child]:border-0",
        props.tableLayout?.rowRounded && "[&_td:first-child]:rounded-l-lg",
        props.tableLayout?.rowRounded && "[&_td:last-child]:rounded-r-lg",
        props.tableClassNames?.body
      )}
    >
      {children}
    </tbody>
  )
}

function DataGridTableFoot({ children }: { children: ReactNode }) {
  const { props } = useDataGrid()
  return <tfoot data-bcn="data-grid-table" className={cn("border-t", props.tableClassNames?.footer)}>{children}</tfoot>
}

function DataGridTableFootRow({ children }: { children: ReactNode }) {
  const { props } = useDataGrid()
  return (
    <tr
      data-bcn="data-grid-table"
      className={cn(
        "bg-muted",
        props.tableLayout?.cellBorder && "*:last:border-e-0"
      )}
    >
      {children}
      <DataGridTableFillFootCell />
    </tr>
  )
}

function DataGridTableFootRowCell({
  children,
  colSpan,
  className,
}: {
  children?: ReactNode
  colSpan?: number
  className?: string
}) {
  const { props } = useDataGrid()
  const spacing = footerCellSpacingVariants({
    size: props.tableLayout?.dense ? "dense" : "default",
  })
  return (
    <td
      data-bcn="data-grid-table"
      colSpan={colSpan}
      className={cn(
        "text-muted-foreground border-t align-middle font-medium",
        spacing,
        props.tableLayout?.cellBorder && "border-e",
        className
      )}
    >
      {children}
    </td>
  )
}

function DataGridTableBodyRowSkeleton({ children, rowIndex, rowRef }: { children: ReactNode; rowIndex?: number; rowRef?: Ref<HTMLTableRowElement> }) {
  const { table, props } = useDataGrid()

  return (
    <tr
      data-bcn="data-grid-table"
      aria-rowindex={rowIndex}
      ref={rowRef}
      className={cn(
        "bg-background",
        props.onRowClick && "cursor-pointer",
        !props.tableLayout?.stripped &&
          props.tableLayout?.rowBorder &&
          "border-border border-b [&:not(:last-child)>td]:border-b",
        props.tableLayout?.cellBorder && "*:last:border-e-0",
        props.tableLayout?.stripped && "hover:bg-transparent",
        table.options.enableRowSelection && "*:first:relative",
        props.tableClassNames?.bodyRow
      )}
    >
      {children}
      <DataGridTableFillBodyCell />
    </tr>
  )
}

function DataGridTableBodyRowSkeletonCell<TData extends RowData>({
  children,
  column,
}: {
  children: ReactNode
  column: DataGridColumn<TData>
}) {
  const { props, table } = useDataGrid()
  const bodyCellSpacing = bodyCellSpacingVariants({
    size: props.tableLayout?.dense ? "dense" : "default",
  })

  return (
    <td
      data-bcn="data-grid-table"
      style={
        props.tableLayout?.columnsResizable
          ? { width: `calc(var(--col-${column.id}-size) * 1px)` }
          : undefined
      }
      className={cn(
        "align-middle",
        bodyCellSpacing,
        props.tableLayout?.cellBorder && "border-e",
        props.tableLayout?.columnsResizable && column.getCanResize() && "truncate",
        column.columnDef.meta?.cellClassName,
        props.tableLayout?.columnsPinnable &&
          column.getCanPin() &&
          "[&[data-pinned][data-last-col]]:border-border data-pinned:bg-background [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end][data-last-col=end]]:border-s!",
        column.getIndex() === 0 || column.getIndex() === getDataGridVisibleColumns(table).length - 1
          ? props.tableClassNames?.edgeCell
          : ""
      )}
    >
      {children}
    </td>
  )
}

function DataGridTableBodyRow<TData extends RowData>({
  children,
  row,
  pinnedBoundary,
  rowRef,
  dndRef,
  dndStyle,
  rowIndex,
}: {
  children: ReactNode
  row: DataGridRow<TData>
  pinnedBoundary?: DataGridTablePinnedBoundary
  rowRef?: React.Ref<HTMLTableRowElement>
  dndRef?: React.Ref<HTMLTableRowElement>
  dndStyle?: CSSProperties
  rowIndex?: number
}) {
  const { props, table } = useDataGrid()
  const isRowPinned = row.getIsPinned()

  return (
    <tr
      data-bcn="data-grid-table"
      aria-rowindex={rowIndex}
      ref={(node) => {
        assignRef(rowRef, node)
        assignRef(dndRef, node)
      }}
      style={{ ...(dndStyle ? dndStyle : null) }}
      data-state={table.options.enableRowSelection && row.getIsSelected() ? "selected" : undefined}
      data-row-pinned={isRowPinned || undefined}
      data-row-pinned-boundary={pinnedBoundary}
      onClick={() => props.onRowClick && props.onRowClick(row.original)}
      className={cn(
        "data-grid-row-layout [@media(hover:hover)]:not-data-[state=selected]:hover:bg-muted forced-colors:data-[state=selected]:bg-[Highlight] forced-colors:data-[state=selected]:text-[HighlightText] data-[state=selected]:bg-muted",
        props.onRowClick && "cursor-pointer",
        !props.tableLayout?.stripped &&
          props.tableLayout?.rowBorder &&
          "border-border border-b [&:not(:last-child)>td]:border-b",
        props.tableLayout?.cellBorder && "*:last:border-e-0",
        props.tableLayout?.stripped && "odd:bg-muted/40",
        table.options.enableRowSelection && "*:first:relative",
        props.tableLayout?.rowsPinnable && isRowPinned && "bg-muted",
        pinnedBoundary === "top" && "[&>td]:shadow-[0_2px_0_rgba(0,0,0,0.03)]",
        pinnedBoundary === "bottom" && "[&>td]:shadow-[0_2px_0_rgba(0,0,0,0.03)]",
        props.tableClassNames?.bodyRow
      )}
    >
      {children}
      <DataGridTableFillBodyCell />
    </tr>
  )
}

function DataGridTableBodyRowExpandded<TData extends RowData>({
  row,
  rowIndex,
}: {
  row: DataGridRow<TData>
  rowIndex?: number
}) {
  const { props, table } = useDataGrid()

  return (
    <tr data-bcn="data-grid-table" aria-rowindex={rowIndex} className={cn(props.tableLayout?.rowBorder && "[&:not(:last-child)>td]:border-b")}>
      <td colSpan={row.getVisibleCells().length + (props.tableLayout?.columnsResizable ? 1 : 0)}>
        {table
          .getAllColumns()
          .find((column) => column.columnDef.meta?.expandedContent)
          ?.columnDef.meta?.expandedContent?.(row.original)}
      </td>
    </tr>
  )
}

function DataGridTableBodyRowCell<TData extends RowData>({
  children,
  cell,
  dndRef,
  dndStyle,
}: {
  children: ReactNode
  cell: DataGridCell<TData, unknown>
  dndRef?: React.Ref<HTMLTableCellElement>
  dndStyle?: CSSProperties
}) {
  const { props, pinningEnabled } = useDataGrid()

  const { column, row } = cell
  const isPinned = column.getIsPinned()
  const isEditing = cell
    .getContext()
    .table.options.meta?.editing?.isCellEditing(row.id, column.id)
  const isLastStartPinned = isPinned === "start" && column.getIsLastColumn("start")
  const isFirstEndPinned = isPinned === "end" && column.getIsFirstColumn("end")
  const bodyCellSpacing = bodyCellSpacingVariants({
    size: props.tableLayout?.dense ? "dense" : "default",
  })
  const pinningStyles =
    props.tableLayout?.columnsPinnable && pinningEnabled !== false && column.getCanPin() ? getPinningStyles(column) : undefined

  return (
    <td
      data-bcn="data-grid-table"
      key={cell.id}
      ref={dndRef}
      {...(props.tableLayout?.columnsDraggable && !isPinned ? { cell } : {})}
      style={{
        ...pinningStyles,
        ...(props.tableLayout?.columnsResizable && {
          width: `calc(var(--col-${column.id}-size) * 1px)`,
        }),
        ...(dndStyle ? dndStyle : null),
        ...(pinningStyles &&
          isPinned && {
            insetInlineStart: pinningStyles.insetInlineStart,
            insetInlineEnd: pinningStyles.insetInlineEnd,
            position: pinningStyles.position,
            zIndex: Math.max(
              1,
              typeof dndStyle?.zIndex === "number" ? dndStyle.zIndex : 0
            ),
          }),
      }}
      data-pinned={isPinned || undefined}
      data-last-col={isLastStartPinned ? "start" : isFirstEndPinned ? "end" : undefined}
      className={cn(
        "align-middle",
        bodyCellSpacing,
        props.tableLayout?.cellBorder && "border-e",
        props.tableLayout?.columnsResizable && column.getCanResize() && "truncate",
        cell.column.columnDef.meta?.cellClassName,
        isEditing && "outline outline-1 -outline-offset-1 outline-primary",
        props.tableLayout?.columnsPinnable &&
          column.getCanPin() &&
          "[&[data-pinned][data-last-col]]:border-border data-pinned:bg-background [&[data-pinned=start][data-last-col=start]]:border-e! [&[data-pinned=end][data-last-col=end]]:border-s!",
        column.getIndex() === 0 || column.getIndex() === row.getVisibleCells().length - 1
          ? props.tableClassNames?.edgeCell
          : ""
      )}
    >
      {children}
    </td>
  )
}

function getDataGridTableCellSkeleton<TData extends RowData>(cell: DataGridCell<TData, unknown>) {
  return (
    cell.column.columnDef.meta?.skeleton ?? (
      <div className="bg-muted/70 h-7 w-full animate-pulse rounded-md" />
    )
  )
}

function DataGridTableRenderedRow<TData extends RowData>({
  row,
  pinnedBoundary,
  rowRef,
  rowIndex,
}: {
  row: DataGridRow<TData>
  pinnedBoundary?: DataGridTablePinnedBoundary
  rowRef?: React.Ref<HTMLTableRowElement>
  rowIndex?: number
}) {
  const { props, table } = useDataGrid()
  const isPendingRow =
    props.loadingMode === "skeleton" && Boolean(table.options.meta?.editing?.isRowPending(row.id))

  const editing = table.options.meta?.editing
  // Boolean controls commit directly without opening activeCell. Keep those
  // controls and the measured row mounted too; only row/dialog operations use skeletons.
  const hasPendingInlineCell = isPendingRow && editing?.dialogRowId !== row.id &&
    row.getVisibleCells().some(cell => editing?.isCellPending(row.id, cell.column.id))
  if (isPendingRow && editing?.activeCell?.rowId !== row.id && !hasPendingInlineCell) {
    return (
      <DataGridTableBodyRowSkeleton data-bcn="data-grid-table" rowIndex={rowIndex} rowRef={rowRef}>
        {row.getVisibleCells().map((cell: DataGridCell<TData, unknown>) => (
          <DataGridTableBodyRowSkeletonCell column={cell.column} key={cell.id}>
            {getDataGridTableCellSkeleton(cell)}
          </DataGridTableBodyRowSkeletonCell>
        ))}
      </DataGridTableBodyRowSkeleton>
    )
  }

  return (
    <Fragment>
      <DataGridTableBodyRow row={row} pinnedBoundary={pinnedBoundary} rowRef={rowRef} rowIndex={rowIndex}>
        {row.getVisibleCells().map((cell: DataGridCell<TData, unknown>) => (
          <DataGridTableBodyRowCell cell={cell} key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </DataGridTableBodyRowCell>
        ))}
      </DataGridTableBodyRow>
      {row.getIsExpanded() && <DataGridTableBodyRowExpandded row={row} rowIndex={rowIndex === undefined ? undefined : rowIndex + 1} />}
    </Fragment>
  )
}

function DataGridTableEmpty({ rowIndex }: { rowIndex?: number } = {}) {
  const { table, props } = useDataGrid()
  const visibleColumnCount =
    table.getVisibleLeafColumns().length + (props.tableLayout?.columnsResizable ? 1 : 0)

  return (
    <tr data-bcn="data-grid-table" aria-rowindex={rowIndex}>
      <td
        colSpan={Math.max(visibleColumnCount, 1)}
        className="text-muted-foreground text-sm py-6 text-center"
      >
        {props.emptyMessage || "No data available"}
      </td>
    </tr>
  )
}

function DataGridTableLoader() {
  const { props } = useDataGrid()

  return (
    <div data-bcn="data-grid-table" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <div className="text-muted-foreground bg-card rounded-md text-sm shadow-xs flex items-center gap-2 border px-4 py-2 leading-none font-medium">
        <Spinner className="size-5 opacity-60" />
        {props.loadingMessage || "Loading..."}
      </div>
    </div>
  )
}

function DataGridTableRowPin<TData extends RowData>({ row }: { row: DataGridRow<TData> }) {
  const { props } = useDataGrid()
  if (!props.tableLayout?.rowsPinnable || !row.getCanPin()) return null

  const isPinned = Boolean(row.getIsPinned())
  const label = isPinned ? "Unpin row" : "Pin row"

  return (
    <DropdownMenu data-bcn="data-grid-table">
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={isPinned}
            title={label}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              isPinned && "text-primary hover:text-primary/80"
            )}
            onClick={(event) => event.stopPropagation()}
          />
        }
      >
        <PinIcon className="size-4" fill={isPinned ? "currentColor" : "none"} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36">
        <DropdownMenuItem onClick={() => row.pin("top")}>
          <ArrowUpIcon className="size-3.5" />
          Pin to top
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => row.pin("bottom")}>
          <ArrowDownIcon className="size-3.5" />
          Pin to bottom
        </DropdownMenuItem>
        {isPinned && <DropdownMenuItem onClick={() => row.pin(false)}>Unpin row</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DataGridTableRowSelect<TData extends RowData>({ row }: { row: DataGridRow<TData> }) {
  return (
    <>
      <div
        className={cn(
          "bg-primary absolute inset-s-0 top-0 bottom-0 hidden w-[2px]",
          row.getIsSelected() && "block"
        )}
      ></div>
      <Checkbox
        disabled={!row.getCanSelect()}
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
        className="align-[inherit]"
      />
    </>
  )
}

function DataGridTableRowSelectAll() {
  const { table, recordCount, isLoading } = useDataGrid()

  const isAllSelected = table.getIsAllPageRowsSelected()
  const isSomeSelected = table.getIsSomePageRowsSelected()

  return (
    <Checkbox
      data-bcn="data-grid-table"
      checked={isAllSelected}
      indeterminate={isSomeSelected && !isAllSelected}
      disabled={isLoading || recordCount === 0}
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
      aria-label="Select all"
      className="align-[inherit]"
    />
  )
}

function DataGridTableBodyRowsContent<TData extends RowData>({
  table,
}: {
  table: DataGridTableInstance<TData>
}) {
  const { isLoading, props } = useDataGrid()
  const pagination = table.store.state.pagination

  if (isLoading && props.loadingMode === "skeleton" && pagination?.pageSize) {
    return (
      <>
        {Array.from({ length: pagination.pageSize }).map((_, rowIndex) => (
          <DataGridTableBodyRowSkeleton key={rowIndex}>
            {getDataGridVisibleColumns(table).map((column, colIndex) => (
              <DataGridTableBodyRowSkeletonCell column={column} key={colIndex}>
                {column.columnDef.meta?.skeleton}
              </DataGridTableBodyRowSkeletonCell>
            ))}
          </DataGridTableBodyRowSkeleton>
        ))}
      </>
    )
  }

  if (isLoading && props.loadingMode === "spinner") {
    return (
      <tr data-bcn="data-grid-table">
        <td colSpan={getDataGridVisibleColumns(table).length} className="p-8">
          <div className="flex items-center justify-center">
            <svg
              className="text-muted-foreground mr-3 -ml-1 h-5 w-5 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            {props.loadingMessage || "Loading..."}
          </div>
        </td>
      </tr>
    )
  }

  const resolvedRows = getDataGridTableResolvedRows(table, props.tableLayout?.rowsPinnable)

  if (!resolvedRows.length) return <DataGridTableEmpty data-bcn="data-grid-table" />

  return (
    <>
      {resolvedRows.map(({ row, pinnedBoundary }) => (
        <DataGridTableRenderedRow key={row.id} row={row} pinnedBoundary={pinnedBoundary} />
      ))}
    </>
  )
}

/**
 * Memoized body rows: skip re-renders during active column resize.
 * Column widths update via CSS variables on the <table> element,
 * so the browser handles width changes without React re-renders.
 */
function DataGridTableBodyRows<TData extends RowData>({ grid }: { grid: DataGridContextProps<TData> }) {
  return <DataGridBodySnapshot data-bcn="data-grid-table" value={grid}><DataGridTableBodyRowsContent table={grid.table} /></DataGridBodySnapshot>
}

const MemoizedDataGridTableBodyRows = memo(DataGridTableBodyRows,
  (previous, next) => canSkipDataGridBodyRender(previous.grid, next.grid)) as typeof DataGridTableBodyRows

function DataGridTableBodyRowsAdapter() {
  const grid = useDataGrid()
  return <MemoizedDataGridTableBodyRows data-bcn="data-grid-table" grid={grid} />
}

function DataGridTableHeader<TData extends RowData>() {
  const { table, props } = useDataGrid()

  return (
    <DataGridTableViewport data-bcn="data-grid-table">
      <DataGridTableBase>
        <DataGridTableHead>
          {table.getHeaderGroups().map((headerGroup: DataGridHeaderGroup<TData>, index) => {
            return (
              <DataGridTableHeadRow headerGroup={headerGroup} key={index}>
                {headerGroup.headers.map((header, index) => {
                  const { column } = header

                  return (
                    <DataGridTableHeadRowCell header={header} key={index}>
                      {header.isPlaceholder ? null : props.tableLayout?.columnsResizable &&
                        column.getCanResize() ? (
                        <div className="truncate">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                      {props.tableLayout?.columnsResizable && column.getCanResize() && (
                        <DataGridTableHeadRowCellResize header={header} />
                      )}
                    </DataGridTableHeadRowCell>
                  )
                })}
              </DataGridTableHeadRow>
            )
          })}
        </DataGridTableHead>
      </DataGridTableBase>
    </DataGridTableViewport>
  )
}

function DataGridTable<TData extends RowData>({
  footerContent,
  renderHeader = true,
}: {
  footerContent?: ReactNode
  renderHeader?: boolean
}) {
  const grid = useDataGrid<TData>()
  const { table, props } = grid

  return (
    <DataGridTableViewport data-bcn="data-grid-table">
      <DataGridTableBase>
        {renderHeader && (
          <DataGridTableHead>
            {table.getHeaderGroups().map((headerGroup: DataGridHeaderGroup<TData>, index) => {
              return (
                <DataGridTableHeadRow headerGroup={headerGroup} key={index}>
                  {headerGroup.headers.map((header, index) => {
                    const { column } = header

                    return (
                      <DataGridTableHeadRowCell header={header} key={index}>
                        {header.isPlaceholder ? null : props.tableLayout?.columnsResizable &&
                          column.getCanResize() ? (
                          <div className="truncate">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </div>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                        {props.tableLayout?.columnsResizable && column.getCanResize() && (
                          <DataGridTableHeadRowCellResize header={header} />
                        )}
                      </DataGridTableHeadRowCell>
                    )
                  })}
                </DataGridTableHeadRow>
              )
            })}
          </DataGridTableHead>
        )}

        {renderHeader && (props.tableLayout?.stripped || !props.tableLayout?.rowBorder) && (
          <DataGridTableRowSpacer />
        )}

        <DataGridTableBody>
          <DataGridTableBodyRowsAdapter />
        </DataGridTableBody>

        {footerContent && <DataGridTableFoot>{footerContent}</DataGridTableFoot>}
      </DataGridTableBase>
    </DataGridTableViewport>
  )
}

/**
 * Grip button for row drag and drop. Spread the sortable `attributes` and
 * `listeners` onto it. When dragging is unavailable, pass `disabledReason`
 * so pointer users see why in a tooltip and assistive tech reads it too.
 */
function DataGridTableRowDragHandle({
  className,
  disabled,
  disabledReason,
  ...props
}: ComponentProps<typeof Button> & { disabledReason?: string }) {
  const handle = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Drag to reorder row"
      {...props}
      aria-description={disabled ? disabledReason : undefined}
      disabled={disabled}
      className={cn(
        "size-7 cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing",
        "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-muted-foreground/40",
        "aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-muted-foreground/40",
        className
      )}
    >
      <GripVerticalIcon aria-hidden="true" />
    </Button>
  )

  if (!disabled || !disabledReason) return handle

  return (
    <TooltipProvider data-bcn="data-grid-table">
      <Tooltip>
        {/* A disabled button gets no pointer events, so a wrapper owns the hover. */}
        <TooltipTrigger render={<span className="inline-flex" />}>{handle}</TooltipTrigger>
        <TooltipContent>{disabledReason}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export {
  DataGridTable,
  DataGridTableBase,
  DataGridTableBody,
  DataGridTableBodyRow,
  DataGridTableBodyRowCell,
  DataGridTableBodyRowExpandded,
  DataGridTableRenderedRow,
  DataGridTableBodyRowSkeleton,
  DataGridTableBodyRowSkeletonCell,
  DataGridTableEmpty,
  DataGridTableFoot,
  DataGridTableFootRow,
  DataGridTableFootRowCell,
  DataGridTableHeader,
  DataGridTableHead,
  DataGridTableHeadRow,
  DataGridTableHeadRowCell,
  DataGridTableHeadRowCellResize,
  DataGridTableLoader,
  DataGridTableRowDragHandle,
  DataGridTableRowPin,
  DataGridTableRowSelect,
  DataGridTableRowSelectAll,
  DataGridTableRowSpacer,
  DataGridTableViewport,
  getDataGridTableResolvedRows,
  getDataGridTableRowSections,
}

export type { DataGridTablePinnedBoundary }
