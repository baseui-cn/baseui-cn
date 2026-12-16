/*! @license MIT | baseui-cn/data-grid-column-visibility | https://baseui-cn.com */
"use client"

import { type ReactElement } from "react"
import { getColumnHeaderLabel } from "@/components/data-grid/data-grid"
import type { RowData } from "@tanstack/react-table"
import type { DataGridTable } from "@/components/data-grid/table-features"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function DataGridColumnVisibility<TData extends RowData>({
  table,
  trigger,
}: {
  table: DataGridTable<TData>
  trigger: ReactElement<Record<string, unknown>>
}) {
  return (
    <DropdownMenu data-bcn="data-grid-column-visibility">
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent align="end" className="min-w-[150px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-medium">Toggle Columns</DropdownMenuLabel>
          {table
            .getAllColumns()
            .filter((column) => column.getCanHide())
            .map((column) => {
              return (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  className="capitalize"
                  checked={column.getIsVisible()}
                  onSelect={(event) => event.preventDefault()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                >
                  {getColumnHeaderLabel(column)}
                </DropdownMenuCheckboxItem>
              )
            })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { DataGridColumnVisibility }
