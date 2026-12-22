/*! @license MIT | baseui-cn/date-picker | https://baseui-cn.com */
"use client"

import * as React from "react"
import {
  Day as DefaultDay,
  DayButton as DefaultDayButton,
  DayPicker,
  type ClassNames,
  type CustomComponents,
  type DateRange,
  type Matcher,
  type PropsBase,
} from "@daypicker/react"
import {
  addMonths,
  differenceInCalendarMonths,
  endOfMonth,
  format,
  isSameDay,
  isValid,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns"
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Control corners sit 2px inside the panel radius.
const controlRadius = "rounded-[max(0px,calc(var(--radius,0.5rem)_-_2px))]"

// One geometry model keeps the day, month and year views the same size. Derived values
// are declared beside the base values so the size variants recompute them.
const shellGeometry = [
  "[--rdp-pad:0.75rem] [--rdp-cell-pad:2px] [--rdp-btn:2rem] [--rdp-day-fs:0.8125rem] [--rdp-caption-fs:0.875rem]",
  "[--rdp-grid-btn-h:2.375rem] [--rdp-grid-btn-fs:0.875rem] [--rdp-grid-row-gap:0.5rem] [--rdp-grid-col-gap:0.375rem]",
  "[--rdp-header-gap:0.75rem] [--rdp-nav-h:2.5rem] [--rdp-nav-btn:1.75rem] [--rdp-months-gap:1rem] [--rdp-body-extra:1.75rem]",
  "data-[size=sm]:[--rdp-pad:0.5rem] data-[size=sm]:[--rdp-btn:1.75rem] data-[size=sm]:[--rdp-day-fs:0.75rem] data-[size=sm]:[--rdp-caption-fs:0.8125rem] data-[size=sm]:[--rdp-grid-btn-h:2rem] data-[size=sm]:[--rdp-grid-btn-fs:0.75rem] data-[size=sm]:[--rdp-grid-row-gap:0.375rem] data-[size=sm]:[--rdp-grid-col-gap:0.25rem] data-[size=sm]:[--rdp-header-gap:0.625rem] data-[size=sm]:[--rdp-nav-h:2.25rem] data-[size=sm]:[--rdp-nav-btn:1.5rem] data-[size=sm]:[--rdp-body-extra:1.5rem]",
  "data-[size=lg]:[--rdp-pad:1rem] data-[size=lg]:[--rdp-btn:2.5rem] data-[size=lg]:[--rdp-day-fs:0.9375rem] data-[size=lg]:[--rdp-caption-fs:1rem] data-[size=lg]:[--rdp-grid-btn-h:2.75rem] data-[size=lg]:[--rdp-grid-btn-fs:0.9375rem] data-[size=lg]:[--rdp-grid-row-gap:0.625rem] data-[size=lg]:[--rdp-grid-col-gap:0.5rem] data-[size=lg]:[--rdp-header-gap:0.875rem] data-[size=lg]:[--rdp-nav-h:2.75rem] data-[size=lg]:[--rdp-nav-btn:2rem] data-[size=lg]:[--rdp-body-extra:2rem]",
  "[--rdp-day:calc(var(--rdp-btn)_+_var(--rdp-cell-pad)*2)] [--rdp-cal-w:calc(var(--rdp-day)*7)]",
  "[--rdp-body-h:calc(var(--rdp-day)*6_+_var(--rdp-body-extra))] [--rdp-picker-body-h:calc(var(--rdp-body-h)_-_var(--rdp-header-gap))]",
  "[--rdp-shell-w:calc(var(--rdp-cal-w)*var(--rdp-month-count,1)_+_var(--rdp-months-gap)*(var(--rdp-month-count,1)_-_1)_+_var(--rdp-pad)*2)]",
].join(" ")

// DayPicker toggles its animation classes one token at a time, so they stay single
// marker classes and are animated from the shell. The keyframes ship with the theme.
// Marker classes used in selectors are hyphenated: Tailwind reads `_` as a space.
const shellAnimations = [
  "motion-safe:data-[view-transition=fade]:[&_.rdp-view-panel]:animate-[rdp-view-fade_var(--rdp-animation-duration)_ease-out_both]",
  "motion-safe:data-[view-transition=scale]:[&_.rdp-view-panel]:animate-[rdp-view-scale_var(--rdp-animation-duration)_ease-out_both]",
  "motion-safe:data-[month-transition=slide]:[&_.rdp-weeks-before-enter]:animate-[rdp-slide-in-left_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_.rdp-weeks-before-exit]:animate-[rdp-slide-out-left_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_.rdp-weeks-after-enter]:animate-[rdp-slide-in-right_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_.rdp-weeks-after-exit]:animate-[rdp-slide-out-right_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_[dir=rtl]_.rdp-weeks-before-enter]:animate-[rdp-slide-in-right_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_[dir=rtl]_.rdp-weeks-before-exit]:animate-[rdp-slide-out-right_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_[dir=rtl]_.rdp-weeks-after-enter]:animate-[rdp-slide-in-left_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=slide]:[&_[dir=rtl]_.rdp-weeks-after-exit]:animate-[rdp-slide-out-left_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=fade]:[&_:is(.rdp-weeks-before-enter,.rdp-weeks-after-enter)]:animate-[rdp-fade-in_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:data-[month-transition=fade]:[&_:is(.rdp-weeks-before-exit,.rdp-weeks-after-exit)]:animate-[rdp-fade-out_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:not-data-[month-transition=none]:[&_:is(.rdp-caption-before-enter,.rdp-caption-after-enter)]:animate-[rdp-fade-in_var(--rdp-animation-duration)_ease-out_forwards]",
  "motion-safe:not-data-[month-transition=none]:[&_:is(.rdp-caption-before-exit,.rdp-caption-after-exit)]:animate-[rdp-fade-out_var(--rdp-animation-duration)_ease-out_forwards]",
].join(" ")

const shellClassName = cn(
  "rdp-shell box-border h-[calc(var(--rdp-pad)*2_+_var(--rdp-nav-h)_+_var(--rdp-body-h))] w-(--rdp-shell-w) max-w-full overflow-hidden rounded-(--radius,0.5rem) border border-border bg-popover text-popover-foreground shadow-sm data-[months=2]:max-w-none data-[months=3]:max-w-none data-pending:[&>*]:invisible",
  "in-[.rdp-range-picker[data-framed=true]]:rounded-none in-[.rdp-range-picker[data-framed=true]]:border-0 in-[.rdp-range-picker[data-framed=true]]:shadow-none in-[.rdp-popover]:rounded-[inherit] in-[.rdp-popover]:border-0 in-[.rdp-popover]:shadow-none",
  shellGeometry,
  shellAnimations
)

const navButtonClassName = cn(
  "relative m-0 inline-flex size-(--rdp-nav-btn) min-h-(--rdp-nav-btn) min-w-(--rdp-nav-btn) cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 text-popover-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150",
  controlRadius,
  "hover:bg-muted hover:text-foreground focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:m-0 [&_svg]:size-4 [&_svg]:opacity-100"
)

const gridButtonClassName = cn(
  "m-0 inline-flex h-(--rdp-grid-btn-h) min-h-(--rdp-grid-btn-h) w-full cursor-pointer items-center justify-center border-0 bg-transparent px-2 text-(length:--rdp-grid-btn-fs) font-medium text-popover-foreground tabular-nums shadow-none transition-[background-color,color] duration-150",
  controlRadius,
  "[@media(hover:hover)]:enabled:hover:bg-muted [@media(hover:hover)]:enabled:hover:text-foreground enabled:active:bg-transparent focus-visible:relative focus-visible:z-1 focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-0 disabled:bg-transparent disabled:text-popover-foreground disabled:opacity-40 pointer-coarse:min-h-(--rdp-grid-btn-h) pointer-coarse:min-w-0"
)

const gridButtonSelectedClassName =
  "bg-primary font-semibold text-primary-foreground [@media(hover:hover)]:enabled:hover:bg-primary [@media(hover:hover)]:enabled:hover:text-primary-foreground enabled:active:bg-primary"

const gridButtonCurrentClassName =
  "bg-muted font-semibold text-foreground [@media(hover:hover)]:enabled:hover:bg-muted enabled:active:bg-muted"

// The popover keeps the picker's own frame: no padding, and a ring instead of a border.
export const datePickerPopoverClassName =
  "rdp-popover_content rdp-popover max-h-none w-auto max-w-[calc(100vw-1rem)] gap-0 overflow-hidden rounded-[calc(var(--radius)+4px)] border-0 p-0 text-sm/[calc(1.25/0.875)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_5%,transparent),0_25px_50px_-12px_rgb(0_0_0/0.25)] transition-none scale-none data-starting-style:scale-none data-ending-style:scale-none dark:shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_5%,transparent),0_25px_50px_-12px_rgb(0_0_0/0.25)]"

const defaultCalendarClassNames: Partial<ClassNames> = {
  root: "rdp-root rdp-root--embedded relative box-border size-full rounded-[inherit] bg-transparent p-(--rdp-pad) tabular-nums",
  months:
    "rdp-months relative flex w-[calc(var(--rdp-cal-w)*var(--rdp-month-count,1)_+_var(--rdp-months-gap)*(var(--rdp-month-count,1)_-_1))] max-w-none flex-nowrap items-stretch gap-(--rdp-months-gap)",
  month:
    "rdp-month w-(--rdp-cal-w) in-data-[nav-layout=after]:relative in-data-[nav-layout=around]:relative",
  month_caption:
    "rdp-month_caption flex h-(--rdp-nav-h) content-center items-center pe-[calc(var(--rdp-nav-btn)*2_+_0.5rem)] font-semibold in-data-[nav-layout=around]:relative in-data-[nav-layout=around]:mx-(--rdp-nav-btn) in-data-[nav-layout=around]:justify-center in-data-[nav-layout=around]:pe-0",
  caption_label: cn(
    "rdp-caption_label relative z-1 inline-flex items-center gap-1.5 border-0 text-(length:--rdp-caption-fs) font-semibold whitespace-nowrap text-popover-foreground"
  ),
  nav: "rdp-nav absolute end-0 top-0 flex h-(--rdp-nav-h) items-center gap-1",
  button_previous: cn(
    "rdp-button_previous",
    navButtonClassName,
    "in-data-[nav-layout=around]:absolute in-data-[nav-layout=around]:start-0 in-data-[nav-layout=around]:top-0 in-data-[nav-layout=around]:h-(--rdp-nav-h)"
  ),
  button_next: cn(
    "rdp-button_next",
    navButtonClassName,
    "in-data-[nav-layout=around]:absolute in-data-[nav-layout=around]:end-0 in-data-[nav-layout=around]:top-0 in-data-[nav-layout=around]:h-(--rdp-nav-h)"
  ),
  chevron: "rdp-chevron inline-block text-current rtl:rotate-180",
  month_grid:
    "rdp-month_grid border-collapse border-spacing-0 in-[.rdp-range-panel]:h-(--rdp-body-h) in-[.rdp-range-panel]:w-full in-[.rdp-range-panel]:table-fixed",
  weekday: "rdp-weekday py-2 text-center text-[smaller] font-medium text-muted-foreground",
  week_number: cn(
    "rdp-week_number h-(--rdp-day) w-(--rdp-day) border-0 text-center text-[small] font-normal text-muted-foreground opacity-75",
    controlRadius
  ),
  day: "rdp-day h-(--rdp-day) w-(--rdp-day) p-(--rdp-cell-pad) text-center",
  day_button: cn(
    "rdp-day_button m-0 flex size-(--rdp-btn) cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-(length:--rdp-day-fs) text-popover-foreground outline-none transition-[background-color,color] duration-150 focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] disabled:cursor-not-allowed",
    controlRadius
  ),
  hidden: "rdp-hidden invisible",
  footer: "rdp-footer w-0 min-w-full pt-2",
  dropdowns: "rdp-dropdowns relative inline-flex items-center gap-2",
  dropdown:
    "rdp-dropdown absolute inset-y-0 start-0 z-2 m-0 w-full cursor-[inherit] appearance-none border-0 p-0 leading-[inherit] opacity-0",
  weeks_before_enter: "rdp-weeks-before-enter",
  weeks_before_exit: "rdp-weeks-before-exit",
  weeks_after_enter: "rdp-weeks-after-enter",
  weeks_after_exit: "rdp-weeks-after-exit",
  caption_before_enter: "rdp-caption-before-enter",
  caption_before_exit: "rdp-caption-before-exit",
  caption_after_enter: "rdp-caption-after-enter",
  caption_after_exit: "rdp-caption-after-exit",
  dropdown_root:
    "rdp-dropdown_root relative inline-flex items-center data-[disabled=true]:[&_.rdp-chevron]:opacity-40",
}

function mergeCalendarClassNames(classNames: Partial<ClassNames> | undefined) {
  if (!classNames) return defaultCalendarClassNames
  const merged: Partial<ClassNames> = { ...defaultCalendarClassNames }
  for (const [key, value] of Object.entries(classNames) as [keyof ClassNames, string][]) {
    merged[key] = cn(defaultCalendarClassNames[key], value)
  }
  return merged
}

// Range days paint the cell so the band is continuous; the button stays transparent.
const CalendarDay: CustomComponents["Day"] = ({ className, ...props }) => {
  const { modifiers } = props
  const inactive = modifiers.disabled || modifiers.outside
  const active =
    modifiers.selected || modifiers.range_start || modifiers.range_middle || modifiers.range_end
  return (
    <DefaultDay
      data-bcn="date-picker"
      {...props}
      className={cn(
        className,
        !inactive && modifiers.range_middle && "bg-secondary",
        !inactive &&
          (modifiers.range_start || modifiers.range_end) &&
          cn("bg-primary", controlRadius),
        !inactive && modifiers.range_start && !modifiers.range_end && "rounded-e-none",
        !inactive && modifiers.range_end && !modifiers.range_start && "rounded-s-none",
        inactive && active && "rounded-none bg-transparent"
      )}
    />
  )
}

const CalendarDayButton: CustomComponents["DayButton"] = ({ className, ...props }) => {
  const { modifiers } = props
  const inactive = modifiers.disabled || modifiers.outside
  const rangeEdge = modifiers.range_start || modifiers.range_end
  const active = modifiers.selected || rangeEdge || modifiers.range_middle

  let state: string
  if (inactive && active) {
    state =
      "bg-transparent text-muted-foreground opacity-40 hover:bg-transparent hover:text-muted-foreground"
  } else if (rangeEdge) {
    state = "bg-transparent text-primary-foreground hover:bg-transparent"
  } else if (modifiers.range_middle) {
    state = "bg-transparent text-secondary-foreground hover:bg-muted"
  } else if (modifiers.selected) {
    state = "bg-primary text-primary-foreground hover:bg-primary"
  } else if (inactive) {
    state = cn(
      "opacity-40",
      modifiers.outside && "text-muted-foreground hover:bg-muted",
      modifiers.disabled && "cursor-not-allowed hover:bg-transparent"
    )
  } else if (modifiers.today) {
    state = "bg-muted font-semibold text-foreground hover:bg-muted"
  } else {
    state = "hover:bg-muted hover:text-foreground"
  }

  return <DefaultDayButton data-bcn="date-picker" {...props} className={cn(className, state)} />
}

type PickerView = "days" | "months" | "years"

export type DatePickerSize = "sm" | "md" | "lg"
export type DatePickerMonthTransition = "slide" | "fade" | "none"
export type DatePickerViewTransition = "fade" | "scale" | "none"
export type DateFormatPreset =
  | "short"
  | "medium"
  | "long"
  | "full"
  | "iso"
  | "numeric"
  | "compact"
  | "monthDayYear"
  | "dayMonthYear"
export type DateRangeValue = { from?: Date; to?: Date }

export type DateFormatOptions = {
  formatPreset?: DateFormatPreset
  displayFormat?: string
}

export type DateRangeFormatOptions = DateFormatOptions & {
  rangeSeparator?: string
  startPlaceholder?: string
  endPlaceholder?: string
}

export type DateRangePreset = {
  label: string
  getValue: () => { from: Date; to: Date }
}

type SafeCalendarProps = Omit<
  PropsBase,
  | "animate"
  | "className"
  | "classNames"
  | "defaultMonth"
  | "disabled"
  | "endMonth"
  | "mode"
  | "month"
  | "numberOfMonths"
  | "onMonthChange"
  | "required"
  | "startMonth"
>

type SharedPickerProps = {
  className?: string
  classNames?: Partial<ClassNames>
  size?: DatePickerSize
  formatPreset?: DateFormatPreset
  displayFormat?: string
  placeholder?: string
  disabled?: boolean
  minDate?: Date
  maxDate?: Date
  disabledDates?: Matcher | Matcher[]
  enableYearMonthPicker?: boolean
  animated?: boolean
  monthTransition?: DatePickerMonthTransition
  viewTransition?: DatePickerViewTransition
  animationDuration?: number
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  startMonth?: Date
  endMonth?: Date
  calendarProps?: SafeCalendarProps
}

type SingleDatePickerProps = SharedPickerProps & {
  mode?: "single"
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
}

export type MultipleDatePickerProps = SharedPickerProps & {
  mode: "multiple"
  value?: Date[]
  defaultValue?: Date[]
  onValueChange?: (dates: Date[] | undefined) => void
}

export type DatePickerProps = SingleDatePickerProps | MultipleDatePickerProps

export type DatePickerInputProps = Omit<SingleDatePickerProps, "className" | "mode"> & {
  label?: string
  className?: string
  calendarClassName?: string
  triggerClassName?: string
  popoverClassName?: string
  clearable?: boolean
  closeOnSelect?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export type DateRangePickerProps = SharedPickerProps & {
  value?: DateRangeValue
  defaultValue?: DateRangeValue
  onValueChange?: (range: DateRangeValue | undefined) => void
  presets?: DateRangePreset[]
  showPresets?: boolean
  showFooter?: boolean
  closeOnSelect?: boolean
  numberOfMonths?: number
  onApply?: (range: DateRangeValue | undefined) => void
  onCancel?: () => void
}

export type DateRangePickerInputProps = Omit<
  DateRangePickerProps,
  "className" | "onApply" | "onCancel"
> & {
  label?: string
  startLabel?: string
  endLabel?: string
  startPlaceholder?: string
  endPlaceholder?: string
  rangeSeparator?: string
  className?: string
  calendarClassName?: string
  triggerClassName?: string
  popoverClassName?: string
  clearable?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

const DATE_FORMAT_PRESETS: Record<DateFormatPreset, string> = {
  short: "MM/dd/yyyy",
  medium: "MMM d, yyyy",
  long: "MMMM d, yyyy",
  full: "EEEE, MMMM d, yyyy",
  iso: "yyyy-MM-dd",
  numeric: "M/d/yyyy",
  compact: "MM/dd/yy",
  monthDayYear: "MMMM d, yyyy",
  dayMonthYear: "d MMMM yyyy",
}

export const defaultDateRangePresets: DateRangePreset[] = [
  {
    label: "Today",
    getValue: () => {
      const today = startOfDay(new Date())
      return { from: today, to: today }
    },
  },
  {
    label: "Yesterday",
    getValue: () => {
      const yesterday = subDays(startOfDay(new Date()), 1)
      return { from: yesterday, to: yesterday }
    },
  },
  {
    label: "Last 7 days",
    getValue: () => {
      const today = startOfDay(new Date())
      return { from: subDays(today, 6), to: today }
    },
  },
  {
    label: "Last 30 days",
    getValue: () => {
      const today = startOfDay(new Date())
      return { from: subDays(today, 29), to: today }
    },
  },
  {
    label: "This month",
    getValue: () => {
      const today = startOfDay(new Date())
      return { from: startOfMonth(today), to: startOfDay(endOfMonth(today)) }
    },
  },
  {
    label: "Last month",
    getValue: () => {
      const previousMonth = subMonths(startOfDay(new Date()), 1)
      return {
        from: startOfMonth(previousMonth),
        to: startOfDay(endOfMonth(previousMonth)),
      }
    },
  },
  {
    label: "Year to date",
    getValue: () => {
      const today = startOfDay(new Date())
      return { from: startOfYear(today), to: today }
    },
  },
]

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && isValid(value)
}

export function normalizeMonth(date: Date, minDate?: Date, maxDate?: Date): Date {
  const normalized = new Date(date.getFullYear(), date.getMonth(), 1)
  const minimum = minDate ? new Date(minDate.getFullYear(), minDate.getMonth(), 1) : undefined
  const maximum = maxDate ? new Date(maxDate.getFullYear(), maxDate.getMonth(), 1) : undefined

  if (minimum && normalized < minimum) return minimum
  if (maximum && normalized > maximum) return maximum
  return normalized
}

function normalizeVisibleMonth(
  date: Date,
  startMonth: Date | undefined,
  endMonth: Date | undefined,
  numberOfMonths: number
) {
  const normalized = normalizeMonth(date)
  const latestStart = endMonth ? subMonths(endMonth, numberOfMonths - 1) : undefined
  const effectiveEnd =
    startMonth && latestStart && latestStart < startMonth ? startMonth : latestStart

  return normalizeMonth(normalized, startMonth, effectiveEnd)
}

function getPanelBoundaries(
  startMonth: Date | undefined,
  endMonth: Date | undefined,
  numberOfMonths: number,
  displayIndex: number
) {
  return {
    startMonth: startMonth ? addMonths(startMonth, displayIndex) : undefined,
    endMonth: endMonth ? subMonths(endMonth, numberOfMonths - displayIndex - 1) : undefined,
  }
}

export function getDateFormat(
  formatPreset: DateFormatPreset = "medium",
  displayFormat?: string
): string {
  return displayFormat || DATE_FORMAT_PRESETS[formatPreset]
}

export function formatDate(date: Date | undefined, displayFormat = "MMM d, yyyy"): string {
  if (!isValidDate(date)) return ""

  try {
    return format(date, displayFormat)
  } catch {
    return date.toLocaleDateString()
  }
}

export function formatDateValue(
  date: Date | undefined,
  { formatPreset = "medium", displayFormat }: DateFormatOptions = {}
): string {
  return formatDate(date, getDateFormat(formatPreset, displayFormat))
}

export function formatDateRangeValue(
  range: DateRangeValue | undefined,
  {
    formatPreset = "medium",
    displayFormat,
    rangeSeparator = "\u2013",
    startPlaceholder = "Start date",
    endPlaceholder = "End date",
  }: DateRangeFormatOptions = {}
): string {
  if (!range?.from && !range?.to) return ""

  const formatOptions = { formatPreset, displayFormat }
  const from = formatDateValue(range?.from, formatOptions)
  const to = formatDateValue(range?.to, formatOptions)

  return `${from || startPlaceholder} ${rangeSeparator} ${to || endPlaceholder}`
}

export function formatDateRange(
  range: DateRangeValue | undefined,
  displayFormat = "MMM d, yyyy"
): string {
  return formatDateRangeValue(range, { displayFormat })
}

function getSelectionAnchor(
  selection: Date | Date[] | DateRangeValue | undefined
): Date | undefined {
  if (isValidDate(selection)) return selection
  if (Array.isArray(selection)) return selection.find(isValidDate)
  if (!selection) return undefined
  return isValidDate(selection.from)
    ? selection.from
    : isValidDate(selection.to)
      ? selection.to
      : undefined
}

function getEffectiveBoundaries({
  minDate,
  maxDate,
  startMonth,
  endMonth,
}: Pick<SharedPickerProps, "minDate" | "maxDate" | "startMonth" | "endMonth">) {
  const starts = [minDate, startMonth].filter(isValidDate).map((date) => normalizeMonth(date))
  const ends = [maxDate, endMonth].filter(isValidDate).map((date) => normalizeMonth(date))

  const effectiveStart = starts.length
    ? new Date(Math.max(...starts.map((date) => date.getTime())))
    : undefined
  const effectiveEnd = ends.length
    ? new Date(Math.min(...ends.map((date) => date.getTime())))
    : undefined

  if (effectiveStart && effectiveEnd && effectiveStart > effectiveEnd) {
    return { startMonth: effectiveStart, endMonth: effectiveStart }
  }

  return { startMonth: effectiveStart, endMonth: effectiveEnd }
}

function getDisabledMatchers(
  disabled: boolean,
  disabledDates: Matcher | Matcher[] | undefined,
  minDate: Date | undefined,
  maxDate: Date | undefined
): Matcher[] {
  const matchers: Matcher[] = []
  if (disabled) matchers.push(true)
  if (disabledDates !== undefined) {
    matchers.push(...(Array.isArray(disabledDates) ? disabledDates : [disabledDates]))
  }
  if (isValidDate(minDate)) matchers.push({ before: minDate })
  if (isValidDate(maxDate)) matchers.push({ after: maxDate })
  return matchers
}

function isSameRange(a: DateRangeValue | undefined, b: DateRangeValue | undefined) {
  const fromMatches = a?.from && b?.from ? isSameDay(a.from, b.from) : a?.from === b?.from
  const toMatches = a?.to && b?.to ? isSameDay(a.to, b.to) : a?.to === b?.to
  return fromMatches && toMatches
}

function isCompleteRange(range: DateRangeValue | undefined): range is { from: Date; to: Date } {
  return isValidDate(range?.from) && isValidDate(range?.to)
}

function useControllableValue<T>(
  controlledValue: T | undefined,
  defaultValue: T | undefined,
  onValueChange: ((value: T | undefined) => void) | undefined
) {
  const [internalValue, setInternalValue] = React.useState<T | undefined>(defaultValue)
  const wasControlled = React.useRef(controlledValue !== undefined)

  React.useEffect(() => {
    if (controlledValue !== undefined || wasControlled.current) {
      setInternalValue(controlledValue)
    }
    wasControlled.current = controlledValue !== undefined
  }, [controlledValue])

  const value = controlledValue !== undefined ? controlledValue : internalValue
  const setValue = React.useCallback(
    (nextValue: T | undefined) => {
      setInternalValue(nextValue)
      onValueChange?.(nextValue)
    },
    [onValueChange]
  )

  return [value, setValue] as const
}

function useControllableOpen(
  controlledOpen: boolean | undefined,
  defaultOpen: boolean,
  onOpenChange: ((open: boolean) => void) | undefined
) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? internalOpen

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      setInternalOpen(nextOpen)
      onOpenChange?.(nextOpen)
    },
    [onOpenChange]
  )

  return [open, setOpen] as const
}

const Chevron: CustomComponents["Chevron"] = ({ orientation, ...props }) => {
  if (orientation === "left") {
    return (
      <ChevronLeftIcon
        data-bcn="date-picker"
        className={cn("size-4", props.className)}
        {...props}
      />
    )
  }
  if (orientation === "right") {
    return (
      <ChevronRightIcon
        data-bcn="date-picker"
        className={cn("size-4", props.className)}
        {...props}
      />
    )
  }
  return (
    <ChevronDownIcon data-bcn="date-picker" className={cn("size-4", props.className)} {...props} />
  )
}

type GridNavigationOptions = {
  columns: number
  onEscape: () => void
}

function useGridNavigation(itemCount: number, { columns, onEscape }: GridNavigationOptions) {
  const gridRef = React.useRef<HTMLDivElement>(null)
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      const currentIndex = itemRefs.current.findIndex((item) => item === document.activeElement)
      if (event.key === "Escape") {
        event.preventDefault()
        onEscape()
        return
      }
      if (currentIndex < 0) return

      const offsets: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columns,
        ArrowDown: columns,
      }
      const offset = offsets[event.key]
      if (!offset) return

      event.preventDefault()
      let nextIndex = currentIndex + offset
      while (nextIndex >= 0 && nextIndex < itemCount && itemRefs.current[nextIndex]?.disabled) {
        nextIndex += offset
      }
      const nextItem = itemRefs.current[nextIndex]
      nextItem?.focus({ preventScroll: true })

      const grid = gridRef.current
      if (grid && nextItem) {
        const itemTop = nextItem.offsetTop
        const itemBottom = itemTop + nextItem.offsetHeight

        if (itemTop < grid.scrollTop) grid.scrollTop = itemTop
        if (itemBottom > grid.scrollTop + grid.clientHeight) {
          grid.scrollTop = itemBottom - grid.clientHeight
        }
      }
    },
    [columns, itemCount, onEscape]
  )

  return { gridRef, itemRefs, onKeyDown }
}

type CaptionToggleProps = {
  label: string
  expanded: boolean
  onClick: () => void
  ariaLabel: string
}

function CaptionToggle({ label, expanded, onClick, ariaLabel }: CaptionToggleProps) {
  return (
    <Button
      data-bcn="date-picker"
      type="button"
      variant="ghost"
      size="sm"
      className={cn(
        "rdp-caption_label rdp-caption_label--button relative z-1 m-0 inline-flex h-(--rdp-nav-btn) min-h-(--rdp-nav-btn) min-w-0 cursor-pointer items-center justify-start gap-1.5 border-0 bg-transparent px-2 text-(length:--rdp-caption-fs) leading-none font-semibold whitespace-nowrap text-popover-foreground shadow-none transition-[background-color,color] duration-150 pointer-coarse:min-h-(--rdp-nav-btn) pointer-coarse:min-w-0",
        controlRadius,
        "[@media(hover:hover)]:enabled:hover:bg-muted [@media(hover:hover)]:enabled:hover:text-foreground enabled:active:bg-muted data-[expanded]:bg-muted data-[expanded]:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      )}
      onClick={onClick}
      data-expanded={expanded ? "" : undefined}
      aria-expanded={expanded}
      aria-label={ariaLabel}
    >
      <span>{label}</span>
      <ChevronDownIcon
        className="rdp-caption_chevron -mx-0.5 inline-block size-3.5 shrink-0 origin-center transition-none in-data-[animated=true]:transition-transform in-data-[animated=true]:duration-(--rdp-animation-duration) in-data-[animated=true]:ease-in-out in-data-[expanded]:rotate-180 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </Button>
  )
}

type PickerHeaderProps = CaptionToggleProps & {
  showNav?: boolean
  onPrevious?: () => void
  onNext?: () => void
  previousDisabled?: boolean
  nextDisabled?: boolean
}

function PickerHeader({
  label,
  expanded,
  onClick,
  ariaLabel,
  showNav = false,
  onPrevious,
  onNext,
  previousDisabled,
  nextDisabled,
}: PickerHeaderProps) {
  return (
    <div
      data-bcn="date-picker"
      className="rdp-picker_header mb-(--rdp-header-gap) flex h-(--rdp-nav-h) items-center justify-between gap-2"
    >
      <CaptionToggle label={label} expanded={expanded} onClick={onClick} ariaLabel={ariaLabel} />
      {showNav ? (
        <div
          className="rdp-picker_nav inline-flex shrink-0 items-center gap-1"
          role="group"
          aria-label="Navigate year"
        >
          <button
            type="button"
            className={cn("rdp-button_previous", navButtonClassName)}
            onClick={onPrevious}
            disabled={previousDisabled}
            aria-label="Previous year"
          >
            <ChevronLeftIcon className="rdp-chevron size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={cn("rdp-button_next", navButtonClassName)}
            onClick={onNext}
            disabled={nextDisabled}
            aria-label="Next year"
          >
            <ChevronRightIcon className="rdp-chevron size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  )
}

type YearGridProps = {
  years: number[]
  selectedYear: number
  currentYear: number
  onSelect: (year: number) => void
  onEscape: () => void
}

function YearGrid({ years, selectedYear, currentYear, onSelect, onEscape }: YearGridProps) {
  const selectedIndex = Math.max(0, years.indexOf(selectedYear))
  const { gridRef, itemRefs, onKeyDown } = useGridNavigation(years.length, {
    columns: 3,
    onEscape,
  })

  React.useLayoutEffect(() => {
    const grid = gridRef.current
    const selectedItem = itemRefs.current[selectedIndex]
    if (!grid || !selectedItem) return

    const centeredTop = selectedItem.offsetTop - (grid.clientHeight - selectedItem.offsetHeight) / 2
    grid.scrollTop = Math.max(0, Math.min(centeredTop, grid.scrollHeight - grid.clientHeight))
    selectedItem?.focus({ preventScroll: true })
  }, [gridRef, itemRefs, selectedIndex])

  return (
    <div
      data-bcn="date-picker"
      ref={gridRef}
      className="rdp-year_grid relative grid size-full auto-rows-(--rdp-grid-btn-h) grid-cols-3 content-start gap-x-(--rdp-grid-col-gap) gap-y-(--rdp-grid-row-gap) overflow-y-auto overscroll-contain px-1 pt-1 pb-2 [scrollbar-color:var(--muted-foreground)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[color-mix(in_oklab,var(--muted-foreground)_70%,transparent)] [&::-webkit-scrollbar-thumb]:bg-clip-padding [&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground [&::-webkit-scrollbar-track]:bg-transparent"
      role="listbox"
      aria-label="Choose year"
      onKeyDown={onKeyDown}
    >
      {years.map((year, index) => {
        const isSelected = year === selectedYear
        const isCurrent = year === currentYear
        return (
          <Button
            key={year}
            ref={(element) => {
              itemRefs.current[index] = element
            }}
            type="button"
            role="option"
            tabIndex={index === selectedIndex ? 0 : -1}
            aria-selected={isSelected}
            size="sm"
            variant="ghost"
            className={cn(
              "rdp-grid_button",
              gridButtonClassName,
              isSelected && cn("rdp-grid_button--selected", gridButtonSelectedClassName),
              isCurrent && !isSelected && cn("rdp-grid_button--current", gridButtonCurrentClassName)
            )}
            onClick={() => onSelect(year)}
          >
            {year}
          </Button>
        )
      })}
    </div>
  )
}

type MonthGridProps = {
  year: number
  displayMonth: number
  selectedMonth: number
  selectedYear: number
  currentMonth: number
  currentYear: number
  startMonth?: Date
  endMonth?: Date
  onSelect: (monthIndex: number) => void
  onEscape: () => void
}

function MonthGrid({
  year,
  displayMonth,
  selectedMonth,
  selectedYear,
  currentMonth,
  currentYear,
  startMonth,
  endMonth,
  onSelect,
  onEscape,
}: MonthGridProps) {
  const preferredIndex = year === selectedYear ? selectedMonth : displayMonth
  const { gridRef, itemRefs, onKeyDown } = useGridNavigation(MONTH_LABELS.length, {
    columns: 3,
    onEscape,
  })

  React.useLayoutEffect(() => {
    const preferred = itemRefs.current[preferredIndex]
    const firstEnabled = itemRefs.current.find((item) => item && !item.disabled)
    ;(preferred?.disabled ? firstEnabled : preferred)?.focus({ preventScroll: true })
  }, [itemRefs, preferredIndex, year])

  return (
    <div
      data-bcn="date-picker"
      ref={gridRef}
      className="rdp-month_picker_grid grid size-full auto-rows-(--rdp-grid-btn-h) grid-cols-3 content-center gap-x-(--rdp-grid-col-gap) gap-y-(--rdp-grid-row-gap) p-1"
      role="listbox"
      aria-label="Choose month"
      onKeyDown={onKeyDown}
    >
      {MONTH_LABELS.map((label, monthIndex) => {
        const candidate = new Date(year, monthIndex, 1)
        const disabled = Boolean(
          (startMonth && candidate < startMonth) || (endMonth && candidate > endMonth)
        )
        const isSelected = year === selectedYear && monthIndex === selectedMonth
        const isCurrent = year === currentYear && monthIndex === currentMonth

        return (
          <Button
            key={label}
            ref={(element) => {
              itemRefs.current[monthIndex] = element
            }}
            type="button"
            role="option"
            tabIndex={!disabled && monthIndex === preferredIndex ? 0 : -1}
            aria-selected={isSelected}
            disabled={disabled}
            size="sm"
            variant="ghost"
            className={cn(
              "rdp-grid_button",
              gridButtonClassName,
              isSelected && cn("rdp-grid_button--selected", gridButtonSelectedClassName),
              isCurrent && !isSelected && cn("rdp-grid_button--current", gridButtonCurrentClassName)
            )}
            onClick={() => onSelect(monthIndex)}
          >
            {label}
          </Button>
        )
      })}
    </div>
  )
}

type CalendarSurfaceProps = SharedPickerProps & {
  mode: "single" | "multiple" | "range"
  selection: Date | Date[] | DateRangeValue | undefined
  onSelect: (value: Date | Date[] | DateRangeValue | undefined) => void
  numberOfMonths?: number
}

type CalendarSurfaceContextValue = {
  enableYearMonthPicker: boolean
  panelViews: Record<number, PickerView>
  now: Date
  startMonth?: Date
  endMonth?: Date
  numberOfMonths: number
  setPanelView: (displayIndex: number, view: PickerView) => void
  setPanelMonth: (displayIndex: number, month: Date) => void
  returnPanelToDays: (displayIndex: number) => void
}

const rangePanelClassName =
  "rdp-range_panel rdp-range-panel h-[calc(var(--rdp-nav-h)_+_var(--rdp-body-h))] min-h-[calc(var(--rdp-nav-h)_+_var(--rdp-body-h))] w-(--rdp-cal-w) max-w-(--rdp-cal-w) min-w-(--rdp-cal-w) flex-[0_0_var(--rdp-cal-w)]"

const viewPanelClassName = "rdp-view_panel rdp-view-panel h-(--rdp-picker-body-h) min-h-0 w-full"

const CalendarSurfaceContext = React.createContext<CalendarSurfaceContextValue | null>(null)

function useCalendarSurfaceContext() {
  const context = React.useContext(CalendarSurfaceContext)
  if (!context) throw new Error("Date picker panel must be rendered inside CalendarSurface")
  return context
}

const CalendarMonth: CustomComponents["Month"] = ({
  calendarMonth,
  displayIndex,
  className,
  children,
  ...props
}) => {
  const context = useCalendarSurfaceContext()
  const view = context.panelViews[displayIndex] ?? "days"

  if (view === "days") {
    return (
      <div
        data-bcn="date-picker"
        {...props}
        className={cn(className, context.numberOfMonths > 1 && rangePanelClassName)}
        data-rdp-panel={displayIndex}
      >
        {children}
      </div>
    )
  }

  const panelMonth = calendarMonth.date
  const panelYear = panelMonth.getFullYear()
  const panelMonthIndex = panelMonth.getMonth()
  const panelBoundaries = getPanelBoundaries(
    context.startMonth,
    context.endMonth,
    context.numberOfMonths,
    displayIndex
  )
  const fromYear = panelBoundaries.startMonth?.getFullYear() ?? context.now.getFullYear() - 100
  const toYear = panelBoundaries.endMonth?.getFullYear() ?? context.now.getFullYear() + 20
  const years = Array.from({ length: toYear - fromYear + 1 }, (_, index) => fromYear + index)
  const previousYearMonth = new Date(panelYear - 1, panelMonthIndex, 1)
  const nextYearMonth = new Date(panelYear + 1, panelMonthIndex, 1)
  const previousDisabled = Boolean(
    panelBoundaries.startMonth && previousYearMonth < panelBoundaries.startMonth
  )
  const nextDisabled = Boolean(panelBoundaries.endMonth && nextYearMonth > panelBoundaries.endMonth)

  return (
    <div
      data-bcn="date-picker"
      {...props}
      className={cn(
        className,
        "rdp-month--picker flex h-[calc(var(--rdp-nav-h)_+_var(--rdp-body-h))] w-(--rdp-cal-w) flex-col",
        context.numberOfMonths > 1 && rangePanelClassName
      )}
      data-panel-view={view}
      data-rdp-panel={displayIndex}
    >
      {view === "years" ? (
        <>
          <PickerHeader
            label={format(panelMonth, "MMMM yyyy")}
            expanded
            onClick={() => context.returnPanelToDays(displayIndex)}
            ariaLabel={`Close year picker for ${format(panelMonth, "MMMM yyyy")}`}
          />
          <div key={`years-${displayIndex}`} className={viewPanelClassName}>
            <YearGrid
              years={years}
              selectedYear={panelYear}
              currentYear={context.now.getFullYear()}
              onEscape={() => context.returnPanelToDays(displayIndex)}
              onSelect={(year) => {
                context.setPanelMonth(displayIndex, new Date(year, panelMonthIndex, 1))
                context.setPanelView(displayIndex, "months")
              }}
            />
          </div>
        </>
      ) : (
        <>
          <PickerHeader
            label={String(panelYear)}
            expanded
            onClick={() => context.setPanelView(displayIndex, "years")}
            ariaLabel={`Select year for panel ${displayIndex + 1}`}
            showNav
            onPrevious={() => context.setPanelMonth(displayIndex, previousYearMonth)}
            onNext={() => context.setPanelMonth(displayIndex, nextYearMonth)}
            previousDisabled={previousDisabled}
            nextDisabled={nextDisabled}
          />
          <div key={`months-${displayIndex}`} className={viewPanelClassName}>
            <MonthGrid
              year={panelYear}
              displayMonth={panelMonthIndex}
              selectedMonth={panelMonthIndex}
              selectedYear={panelYear}
              currentMonth={context.now.getMonth()}
              currentYear={context.now.getFullYear()}
              startMonth={panelBoundaries.startMonth}
              endMonth={panelBoundaries.endMonth}
              onEscape={() => context.setPanelView(displayIndex, "years")}
              onSelect={(monthIndex) => {
                context.setPanelMonth(displayIndex, new Date(panelYear, monthIndex, 1))
                requestAnimationFrame(() => context.returnPanelToDays(displayIndex))
              }}
            />
          </div>
        </>
      )}
    </div>
  )
}

const CalendarMonthCaption: CustomComponents["MonthCaption"] = ({
  calendarMonth,
  displayIndex,
  className,
  children,
  ...props
}) => {
  const context = useCalendarSurfaceContext()

  if (!context.enableYearMonthPicker) {
    return (
      <div data-bcn="date-picker" {...props} className={className}>
        {children}
      </div>
    )
  }

  return (
    <div data-bcn="date-picker" {...props} className={className}>
      <CaptionToggle
        label={format(calendarMonth.date, "MMMM yyyy")}
        expanded={false}
        onClick={() => context.setPanelView(displayIndex, "years")}
        ariaLabel={`Select year and month. Currently ${format(calendarMonth.date, "MMMM yyyy")}`}
      />
    </div>
  )
}

// DayPicker removes the outgoing month when its animation ends, so it must not
// animate at all when motion is reduced and the animation never runs.
function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

// Side-by-side months do not fit on phones, so show one month below this width.
function useIsNarrowViewport() {
  const [narrow, setNarrow] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia("(max-width: 39.99rem)")
    const update = () => setNarrow(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return narrow
}

const subscribeToNothing = () => () => {}

// Reads the current date only in the browser. Server and prerender passes get
// `null`, so frameworks that prerender (Next.js Cache Components) never see
// `new Date()` during render, and static HTML never bakes in the build date.
function useNow() {
  const isClient = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false
  )
  const [now, setNow] = React.useState<Date | null>(() => (isClient ? new Date() : null))
  React.useEffect(() => {
    if (!now) setNow(new Date())
  }, [now])
  return now
}

// Stands in for "today" until the browser date is known. Days before 1900 are
// never shown, so nothing is marked as today while the calendar is hidden.
const PENDING_TODAY = new Date(1900, 0, 1)

function CalendarSurface({
  mode,
  selection,
  onSelect,
  className,
  classNames,
  size = "md",
  disabled = false,
  minDate,
  maxDate,
  disabledDates,
  enableYearMonthPicker = true,
  animated = true,
  monthTransition = "slide",
  viewTransition = "fade",
  animationDuration = 160,
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  startMonth,
  endMonth,
  numberOfMonths = 1,
  calendarProps,
}: CalendarSurfaceProps) {
  const now = useNow()
  const reducedMotion = usePrefersReducedMotion()
  const boundaries = getEffectiveBoundaries({ minDate, maxDate, startMonth, endMonth })
  const isNarrowViewport = useIsNarrowViewport()
  const requestedMonthCount = isNarrowViewport
    ? 1
    : Number.isFinite(numberOfMonths)
      ? Math.round(numberOfMonths)
      : 1
  const availableMonthCount =
    boundaries.startMonth && boundaries.endMonth
      ? differenceInCalendarMonths(boundaries.endMonth, boundaries.startMonth) + 1
      : requestedMonthCount
  const monthCount = Math.min(3, Math.max(1, requestedMonthCount), Math.max(1, availableMonthCount))
  const [internalMonth, setInternalMonth] = React.useState<Date | null>(() => {
    const candidate =
      (isValidDate(controlledMonth) && controlledMonth) ||
      (isValidDate(defaultMonth) && defaultMonth) ||
      getSelectionAnchor(selection) ||
      now
    return candidate
      ? normalizeVisibleMonth(candidate, boundaries.startMonth, boundaries.endMonth, monthCount)
      : null
  })
  // With no month to anchor on, the calendar waits for the browser date and
  // keeps its space hidden until then.
  const pending = !now && !isValidDate(controlledMonth) && !internalMonth
  const [panelViews, setPanelViews] = React.useState<Record<number, PickerView>>({})
  const shellRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setPanelViews((current) => {
      const entries = Object.entries(current).filter(
        ([displayIndex]) => enableYearMonthPicker && Number(displayIndex) < monthCount
      )
      if (entries.length === Object.keys(current).length) return current
      return Object.fromEntries(entries)
    })
  }, [enableYearMonthPicker, monthCount])

  const displayMonth = normalizeVisibleMonth(
    (isValidDate(controlledMonth) && controlledMonth) ||
      internalMonth ||
      now ||
      boundaries.startMonth ||
      PENDING_TODAY,
    boundaries.startMonth,
    boundaries.endMonth,
    monthCount
  )
  const resolvedAnimationDuration = Number.isFinite(animationDuration)
    ? Math.max(0, animationDuration)
    : 160
  const effectiveMonthTransition = animated ? monthTransition : "none"
  const effectiveViewTransition = animated ? viewTransition : "none"
  const visiblePanelViews = Array.from(
    { length: monthCount },
    (_, displayIndex) => panelViews[displayIndex] ?? "days"
  )
  const hasOpenPanelPicker = visiblePanelViews.some((view) => view !== "days")

  function setDisplayMonth(nextMonth: Date) {
    const normalized = normalizeVisibleMonth(
      nextMonth,
      boundaries.startMonth,
      boundaries.endMonth,
      monthCount
    )
    if (!isValidDate(controlledMonth)) setInternalMonth(normalized)
    onMonthChange?.(normalized)
  }

  function setPanelView(displayIndex: number, view: PickerView) {
    setPanelViews((current) => ({ ...current, [displayIndex]: view }))
  }

  function setPanelMonth(displayIndex: number, nextPanelMonth: Date) {
    setDisplayMonth(subMonths(nextPanelMonth, displayIndex))
  }

  function returnPanelToDays(displayIndex: number) {
    setPanelView(displayIndex, "days")
    requestAnimationFrame(() => {
      shellRef.current
        ?.querySelector<HTMLButtonElement>(
          `[data-rdp-panel="${displayIndex}"] .rdp-caption_label--button`
        )
        ?.focus({ preventScroll: true })
    })
  }

  function handleShellKeyDownCapture(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !hasOpenPanelPicker) return

    const targetPanel = (event.target as HTMLElement).closest<HTMLElement>("[data-rdp-panel]")
    const targetIndex = Number(targetPanel?.dataset.rdpPanel)
    const activeDisplayIndex =
      Number.isInteger(targetIndex) && visiblePanelViews[targetIndex] !== "days"
        ? targetIndex
        : visiblePanelViews.findIndex((view) => view !== "days")

    if (activeDisplayIndex < 0) return

    event.preventDefault()
    event.stopPropagation()
    returnPanelToDays(activeDisplayIndex)
  }

  const disabledMatchers = getDisabledMatchers(disabled, disabledDates, minDate, maxDate)
  const calendarClassNames = mergeCalendarClassNames(classNames)
  const rootClassName = cn(calendarClassNames.root, className)
  const contextValue: CalendarSurfaceContextValue = {
    enableYearMonthPicker,
    panelViews,
    now: now ?? displayMonth,
    startMonth: boundaries.startMonth,
    endMonth: boundaries.endMonth,
    numberOfMonths: monthCount,
    setPanelView,
    setPanelMonth,
    returnPanelToDays,
  }

  const commonDayPickerProps = {
    showOutsideDays: true,
    fixedWeeks: true,
    navLayout: "after" as const,
    ...calendarProps,
    // DayPicker clones month DOM for its slide animation. Custom picker panels do not
    // contain DayPicker's animation markers, so only animate complete day calendars.
    animate: effectiveMonthTransition !== "none" && !hasOpenPanelPicker && !reducedMotion,
    month: displayMonth,
    onMonthChange: setDisplayMonth,
    today: calendarProps?.today ?? now ?? PENDING_TODAY,
    startMonth: boundaries.startMonth,
    endMonth: boundaries.endMonth,
    numberOfMonths: monthCount,
    disabled: disabledMatchers,
    classNames: { ...calendarClassNames, root: rootClassName },
    components: {
      Chevron,
      Day: CalendarDay,
      DayButton: CalendarDayButton,
      ...calendarProps?.components,
      Month: CalendarMonth,
      MonthCaption: CalendarMonthCaption,
    },
  }

  const daysView =
    mode === "single" ? (
      <DayPicker
        {...commonDayPickerProps}
        mode="single"
        selected={selection as Date | undefined}
        onSelect={(date) => onSelect(date)}
      />
    ) : mode === "multiple" ? (
      <DayPicker
        {...commonDayPickerProps}
        mode="multiple"
        selected={selection as Date[] | undefined}
        onSelect={(dates) => onSelect(dates)}
      />
    ) : (
      <DayPicker
        {...commonDayPickerProps}
        mode="range"
        resetOnSelect
        selected={selection as DateRange | undefined}
        onSelect={(range) => onSelect(range)}
      />
    )

  return (
    <CalendarSurfaceContext.Provider value={contextValue}>
      <div
        ref={shellRef}
        className={shellClassName}
        data-animated={animated ? "true" : "false"}
        data-disabled={disabled || undefined}
        data-month-transition={effectiveMonthTransition}
        data-months={monthCount}
        data-picker-view={hasOpenPanelPicker ? "mixed" : "days"}
        data-size={size}
        data-view-transition={effectiveViewTransition}
        data-pending={pending || undefined}
        aria-hidden={pending || undefined}
        inert={pending || undefined}
        onKeyDownCapture={handleShellKeyDownCapture}
        style={
          {
            "--rdp-animation-duration": `${resolvedAnimationDuration}ms`,
            "--rdp-month-count": monthCount,
          } as React.CSSProperties
        }
      >
        {daysView}
      </div>
    </CalendarSurfaceContext.Provider>
  )
}

export function DatePicker({
  mode = "single",
  value: controlledValue,
  defaultValue,
  onValueChange,
  ...props
}: DatePickerProps) {
  const [value, setValue] = useControllableValue<Date | Date[]>(
    controlledValue,
    defaultValue,
    onValueChange as ((value: Date | Date[] | undefined) => void) | undefined
  )

  return (
    <CalendarSurface
      data-bcn="date-picker"
      {...props}
      mode={mode}
      selection={value}
      onSelect={(nextValue) => setValue(nextValue as Date | Date[] | undefined)}
    />
  )
}

DatePicker.displayName = "DatePicker"

type DatePickerPresetsProps = {
  presets?: DateRangePreset[]
  value?: DateRangeValue
  onValueChange: (range: DateRangeValue) => void
  className?: string
}

export function DatePickerPresets({
  presets = defaultDateRangePresets,
  value,
  onValueChange,
  className,
}: DatePickerPresetsProps) {
  return (
    <div
      data-bcn="date-picker"
      className={cn(
        "rdp-presets flex flex-[0_0_9.5rem] flex-col gap-0.5 border-e border-border bg-muted p-2 max-[42rem]:w-full max-[42rem]:max-w-[calc(100vw-1rem)] max-[42rem]:flex-none max-[42rem]:flex-row max-[42rem]:overflow-x-auto max-[42rem]:border-e-0 max-[42rem]:border-b",
        className
      )}
      role="group"
      aria-label="Date range presets"
    >
      {presets.map((preset) => {
        const presetValue = preset.getValue()
        return (
          <Button
            key={preset.label}
            type="button"
            variant="ghost"
            size="sm"
            className="rdp-preset_button w-full justify-start border-0 shadow-none aria-pressed:bg-muted aria-pressed:font-semibold aria-pressed:text-foreground max-[42rem]:w-auto max-[42rem]:flex-none"
            aria-pressed={isSameRange(value, presetValue)}
            onClick={() => onValueChange(preset.getValue())}
          >
            {preset.label}
          </Button>
        )
      })}
    </div>
  )
}

function DateRangePickerFooter({
  value,
  onClear,
  onCancel,
  onApply,
}: {
  value?: DateRangeValue
  onClear: () => void
  onCancel: () => void
  onApply: () => void
}) {
  return (
    <div
      data-bcn="date-picker"
      className="rdp-picker_footer flex flex-none items-center justify-between gap-3 border-t border-border bg-popover p-3"
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClear}
        disabled={!value?.from}
        aria-label="Clear date range"
      >
        Clear
      </Button>
      <div className="rdp-picker_footer_actions flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          aria-label="Cancel date range changes"
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onApply}
          disabled={Boolean(value?.from && !value?.to)}
          aria-label="Apply date range"
        >
          Apply
        </Button>
      </div>
    </div>
  )
}

export function DateRangePicker({
  value: controlledValue,
  defaultValue,
  onValueChange,
  presets = defaultDateRangePresets,
  showPresets = false,
  showFooter = false,
  closeOnSelect = false,
  numberOfMonths = 2,
  onApply,
  onCancel,
  ...props
}: DateRangePickerProps) {
  const [value, setValue] = useControllableValue(controlledValue, defaultValue, onValueChange)

  return (
    <div
      data-bcn="date-picker"
      className="rdp-range_picker rdp-range-picker flex w-fit max-w-full items-stretch overflow-hidden rounded-(--radius,0.5rem) bg-popover text-popover-foreground data-[framed=true]:not-in-[.rdp-popover]:border data-[framed=true]:not-in-[.rdp-popover]:border-border data-[framed=true]:not-in-[.rdp-popover]:shadow-sm in-[.rdp-popover]:rounded-[inherit] max-[42rem]:data-[with-presets=true]:flex-col"
      data-framed={showPresets || showFooter || undefined}
      data-with-presets={showPresets || undefined}
    >
      {showPresets ? (
        <DatePickerPresets presets={presets} value={value} onValueChange={setValue} />
      ) : null}
      <div className="rdp-range_picker_main flex min-w-0 flex-col items-stretch overflow-x-auto overscroll-x-contain bg-popover *:[.rdp-shell]:flex-none">
        <CalendarSurface
          {...props}
          mode="range"
          numberOfMonths={numberOfMonths}
          selection={value}
          onSelect={(nextValue) => {
            const nextRange = nextValue as DateRangeValue | undefined
            setValue(nextRange)
            if (closeOnSelect && isCompleteRange(nextRange)) onApply?.(nextRange)
          }}
        />
        {showFooter ? (
          <DateRangePickerFooter
            value={value}
            onClear={() => setValue(undefined)}
            onCancel={() => onCancel?.()}
            onApply={() => onApply?.(value)}
          />
        ) : null}
      </div>
    </div>
  )
}

DateRangePicker.displayName = "DateRangePicker"

function DatePickerTrigger({
  controlId,
  value,
  placeholder,
  ariaLabel,
  disabled,
  clearable,
  size,
  triggerClassName,
  onClear,
  clearLabel,
}: {
  controlId: string
  value: string
  placeholder: string
  ariaLabel: string
  disabled: boolean
  clearable: boolean
  size: DatePickerSize
  triggerClassName?: string
  onClear: () => void
  clearLabel: string
}) {
  const hasValue = Boolean(value)

  return (
    <div
      data-bcn="date-picker"
      className="rdp-input_control group/rdp-input relative flex w-full min-w-0"
      data-size={size}
      data-disabled={disabled || undefined}
    >
      <CalendarIcon
        className="rdp-input_icon pointer-events-none absolute start-3 top-1/2 z-2 size-4 -translate-y-1/2 text-muted-foreground group-data-[disabled=true]/rdp-input:opacity-64"
        aria-hidden="true"
      />
      <Input
        aria-hidden="true"
        className={cn(
          "rdp-input_surface w-full rounded-(--radius) text-[1.1rem]/[1.875rem] data-[size=sm]:text-[1.1rem]/[1.875rem] sm:text-[0.98rem] sm:data-[size=sm]:text-[0.98rem] [&_[data-slot=input]]:cursor-pointer [&_[data-slot=input]]:overflow-hidden [&_[data-slot=input]]:ps-9 [&_[data-slot=input]]:text-ellipsis [&_[data-slot=input]]:whitespace-nowrap",
          clearable && hasValue ? "[&_[data-slot=input]]:pe-10" : "[&_[data-slot=input]]:pe-3",
          "group-has-[.rdp-input-trigger:focus-visible]/rdp-input:border-ring group-has-[.rdp-input-trigger:focus-visible]/rdp-input:shadow-[0_0_0_3px_color-mix(in_oklab,var(--ring)_24%,transparent)]",
          triggerClassName
        )}
        disabled={disabled}
        placeholder={placeholder}
        readOnly
        size={size}
        tabIndex={-1}
        value={value}
      />
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            id={controlId}
            type="button"
            className="rdp-input_trigger rdp-input-trigger absolute inset-0 z-1 w-full min-w-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0 outline-none group-data-[disabled=true]/rdp-input:cursor-not-allowed"
            aria-label={ariaLabel}
          />
        }
      />
      {clearable && hasValue ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={cn(
            "rdp-input_clear absolute end-1 top-1/2 z-3 size-7 min-h-7 min-w-7 -translate-y-1/2 gap-2 pointer-coarse:min-h-7 pointer-coarse:min-w-7 [&_svg:not([class*='size-'])]:size-4",
            size === "sm" && "size-6 min-h-6 min-w-6 pointer-coarse:min-h-6 pointer-coarse:min-w-6",
            controlRadius
          )}
          disabled={disabled}
          aria-label={clearLabel}
          onClick={onClear}
        >
          <XIcon aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  )
}

function PickerInputContainer({
  label,
  controlId,
  className,
  children,
}: {
  label?: string
  controlId: string
  className?: string
  children: React.ReactNode
}) {
  if (!label)
    return (
      <div data-bcn="date-picker" className={cn("rdp-input w-full max-w-96", className)}>
        {children}
      </div>
    )

  return (
    <Field data-bcn="date-picker" className={cn("rdp-input w-full max-w-96", className)}>
      <FieldLabel htmlFor={controlId}>{label}</FieldLabel>
      {children}
    </Field>
  )
}

export function DatePickerInput({
  value: controlledValue,
  defaultValue,
  onValueChange,
  label,
  formatPreset = "medium",
  displayFormat,
  placeholder = "Select date",
  disabled = false,
  size = "md",
  closeOnSelect = true,
  clearable = true,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  calendarClassName,
  triggerClassName,
  popoverClassName,
  calendarProps,
  ...props
}: DatePickerInputProps) {
  const [value, setValue] = useControllableValue(controlledValue, defaultValue, onValueChange)
  const [open, setOpen] = useControllableOpen(controlledOpen, defaultOpen, onOpenChange)
  const controlId = React.useId()
  const formattedValue = formatDateValue(value, { formatPreset, displayFormat })
  const triggerAriaLabel = formattedValue
    ? `Change ${label || "date"}: ${formattedValue}`
    : `Choose ${label || "date"}`

  return (
    <PickerInputContainer
      data-bcn="date-picker"
      label={label}
      controlId={controlId}
      className={className}
    >
      <Popover open={open} onOpenChange={(nextOpen) => setOpen(nextOpen)}>
        <DatePickerTrigger
          controlId={controlId}
          value={formattedValue}
          placeholder={placeholder}
          ariaLabel={triggerAriaLabel}
          disabled={disabled}
          clearable={clearable}
          size={size}
          triggerClassName={triggerClassName}
          clearLabel="Clear date"
          onClear={() => setValue(undefined)}
        />
        <PopoverContent
          align="start"
          sideOffset={8}
          initialFocus={(openType) => openType === "keyboard"}
          className={cn(datePickerPopoverClassName, popoverClassName)}
        >
          <DatePicker
            {...props}
            className={calendarClassName}
            size={size}
            disabled={disabled}
            value={value}
            onValueChange={(nextValue) => {
              setValue(nextValue)
              if (nextValue && closeOnSelect) setOpen(false)
            }}
            calendarProps={calendarProps}
          />
        </PopoverContent>
      </Popover>
    </PickerInputContainer>
  )
}

DatePickerInput.displayName = "DatePickerInput"

export function DateRangePickerInput({
  value: controlledValue,
  defaultValue,
  onValueChange,
  label,
  startLabel = "Start date",
  endLabel = "End date",
  formatPreset = "medium",
  displayFormat,
  placeholder = "Select date range",
  startPlaceholder = "Start date",
  endPlaceholder = "End date",
  rangeSeparator = "\u2013",
  disabled = false,
  size = "md",
  closeOnSelect = false,
  clearable = true,
  showPresets = true,
  showFooter = true,
  presets = defaultDateRangePresets,
  numberOfMonths = 2,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  calendarClassName,
  triggerClassName,
  popoverClassName,
  calendarProps,
  ...props
}: DateRangePickerInputProps) {
  const [value, setValue] = useControllableValue(controlledValue, defaultValue, onValueChange)
  const [draft, setDraft] = React.useState<DateRangeValue | undefined>(value)
  const [open, setOpen] = useControllableOpen(controlledOpen, defaultOpen, onOpenChange)
  const controlId = React.useId()
  const displayedRange = open ? draft : value
  const formattedRange = formatDateRangeValue(displayedRange, {
    formatPreset,
    displayFormat,
    rangeSeparator,
    startPlaceholder,
    endPlaceholder,
  })
  const formatOptions = { formatPreset, displayFormat }
  const formattedStart = formatDateValue(displayedRange?.from, formatOptions)
  const formattedEnd = formatDateValue(displayedRange?.to, formatOptions)
  const triggerAriaLabel = `${label || "Date range"}. ${startLabel}: ${
    formattedStart || startPlaceholder
  }. ${endLabel}: ${formattedEnd || endPlaceholder}`

  React.useEffect(() => {
    if (!open) setDraft(value)
  }, [open, value])

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setDraft(value)
    if (!nextOpen) setDraft(value)
    setOpen(nextOpen)
  }

  const handleDraftChange = (nextRange: DateRangeValue | undefined) => {
    setDraft(nextRange)
    if (!showFooter) setValue(nextRange)
    if (closeOnSelect && isCompleteRange(nextRange)) {
      setValue(nextRange)
      setOpen(false)
    }
  }

  return (
    <PickerInputContainer
      data-bcn="date-picker"
      label={label}
      controlId={controlId}
      className={className}
    >
      <Popover open={open} onOpenChange={(nextOpen) => handleOpenChange(nextOpen)}>
        <DatePickerTrigger
          controlId={controlId}
          value={formattedRange}
          placeholder={placeholder}
          ariaLabel={triggerAriaLabel}
          disabled={disabled}
          clearable={clearable}
          size={size}
          triggerClassName={triggerClassName}
          clearLabel="Clear date range"
          onClear={() => {
            setDraft(undefined)
            setValue(undefined)
          }}
        />
        <PopoverContent
          align="start"
          sideOffset={8}
          initialFocus={(openType) => openType === "keyboard"}
          className={cn(
            datePickerPopoverClassName,
            "rdp-popover_content--range max-[42rem]:max-h-[min(36rem,calc(100vh-1rem))] max-[42rem]:overflow-auto",
            popoverClassName
          )}
        >
          <DateRangePicker
            {...props}
            className={calendarClassName}
            size={size}
            disabled={disabled}
            value={draft}
            onValueChange={handleDraftChange}
            presets={presets}
            showPresets={showPresets}
            showFooter={showFooter}
            numberOfMonths={numberOfMonths}
            calendarProps={calendarProps}
            onCancel={() => {
              setDraft(value)
              setOpen(false)
            }}
            onApply={(nextRange) => {
              setValue(nextRange)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </PickerInputContainer>
  )
}

DateRangePickerInput.displayName = "DateRangePickerInput"
