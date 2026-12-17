"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { dataGridPreviewMap } from "@/components/previews/data-grid-previews"
import { datePickerPreviewMap } from "@/components/previews/date-picker-previews"
import { timePickerPreviewMap } from "@/components/previews/time-picker-previews"

const showcase = [
  {
    href: "/docs/components/data-grid",
    title: "Data Grid",
    text: "Sorting, filters, column visibility, pinning, row selection, inline editing and virtual rows.",
    Preview: dataGridPreviewMap["data-grid-features"],
    className: "lg:col-span-3",
    stage: "items-stretch",
  },
  {
    href: "/docs/components/date-picker",
    title: "Date Range Picker",
    text: "Two months side by side, presets, typed input and min and max dates.",
    Preview: datePickerPreviewMap["date-range-picker-inline"],
    className: "lg:col-span-2",
  },
  {
    href: "/docs/components/time-picker",
    title: "Time Picker",
    text: "A clock dial or typed input, 12 or 24 hours, seconds and steps.",
    Preview: timePickerPreviewMap["time-picker-static"],
  },
  {
    href: "/docs/components/date-picker",
    title: "Date Picker",
    text: "Calendar or input, month and year switcher, and form validation.",
    Preview: datePickerPreviewMap["date-picker-inline"],
  },
  {
    href: "/docs/components/time-picker",
    title: "Date and time in a form",
    text: "Pickers that type, validate and submit like any other field.",
    Preview: timePickerPreviewMap["date-time-form"],
    className: "lg:col-span-2",
  },
]

/** Live pickers and the Data Grid, each linking to its docs page. */
export function HomeDataShowcase() {
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {showcase.map(({ href, title, text, Preview, className, stage }) => (
        <li
          className={cn(
            "group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background",
            className
          )}
          key={title}
        >
          <div
            className={cn(
              "lp-data-card-stage flex flex-1 justify-center overflow-x-auto p-4 sm:p-6",
              stage ?? "items-center"
            )}
          >
            {Preview ? (
              <div className="w-full min-w-0 [&>*]:mx-auto">
                <Preview />
              </div>
            ) : null}
          </div>
          <div className="flex items-start justify-between gap-4 border-t border-border p-4">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold">
                <Link className="underline-offset-4 hover:underline" href={href}>
                  {title}
                </Link>
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
            <ArrowUpRightIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
