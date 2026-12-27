/*! @license MIT | baseui-cn/kpi-dashboard | https://baseui-cn.com */
"use client"

/**
 * KPI Dashboard: headline figures against the previous period, a trend chart for
 * the selected figure, ranked breakdowns and a forecast.
 *
 *   <KpiDashboard
 *     metrics={metrics}
 *     range={range}
 *     onRangeChange={setRange} // load the new period, then pass new metrics
 *     loading={isLoading}
 *   >
 *     <BreakdownCard title="Pipeline by stage" items={stages} format={money} />
 *     <ForecastCard title="Forecast" periods={months} format={money} />
 *   </KpiDashboard>
 *
 * Charts are plain SVG and CSS with no chart library. They use your theme's
 * `--primary` color, and every one can be read as a table.
 */

import * as React from "react"
import { Tabs } from "@base-ui/react/tabs"
import { ArrowDownIcon, ArrowUpIcon, ChartLineIcon, TableIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DateRangePickerInput,
  type DateRangePreset,
  type DateRangeValue,
} from "@/components/ui/date-picker"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type KpiFormat = "number" | "compact" | "percent" | Intl.NumberFormatOptions

export interface KpiPoint {
  /** `YYYY-MM-DD`. */
  date: string
  value: number
  /** The same day of the previous period. */
  previous?: number
}

export interface KpiMetric {
  id: string
  label: string
  value: number
  /** The same figure for the previous period. */
  previous?: number
  /** Percentages are fractions: 0.42 shows as 42%. */
  format?: KpiFormat
  /** Set to "down" when a lower figure is better, such as churn or response time. */
  goodWhen?: "up" | "down"
  /** Shown when there's nothing to compare with, such as "4 deals won". */
  caption?: string
  series: KpiPoint[]
}

export interface KpiDashboardProps extends Omit<React.ComponentProps<"section">, "title"> {
  metrics: KpiMetric[]
  title?: string
  description?: string
  range?: DateRangeValue
  /** Shows the date range picker. */
  onRangeChange?: (range: DateRangeValue) => void
  rangePresets?: DateRangePreset[]
  defaultMetric?: string
  defaultCompare?: boolean
  /** Keeps the current figures on screen, dimmed, while the next ones load. */
  loading?: boolean
  /** Extra controls, next to the date range. */
  actions?: React.ReactNode
  locale?: string
}

const LocaleContext = React.createContext("en-US")

export function KpiDashboard({
  metrics,
  title = "Overview",
  description,
  range,
  onRangeChange,
  rangePresets,
  defaultMetric,
  defaultCompare = true,
  loading = false,
  actions,
  locale = "en-US",
  className,
  children,
  ...props
}: KpiDashboardProps) {
  const id = React.useId()
  const [compare, setCompare] = React.useState(defaultCompare)
  const [selected, setSelected] = React.useState(defaultMetric ?? metrics[0]?.id)
  const active = metrics.some((metric) => metric.id === selected) ? selected : metrics[0]?.id
  const comparable = metrics.some((metric) => metric.previous !== undefined)

  return (
    <LocaleContext.Provider value={locale}>
      <section
        aria-labelledby={`${id}-title`}
        className={cn("@container flex w-full min-w-0 flex-col gap-4", className)}
        data-bcn="kpi-dashboard"
        data-slot="kpi-dashboard"
        {...props}
      >
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h2 className="text-lg/6 font-semibold" id={`${id}-title`}>
              {title}
            </h2>
            {description ? <p className="text-sm/5 text-muted-foreground">{description}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:w-full">
            {comparable ? (
              <label className="flex cursor-pointer items-center gap-2 text-sm/5">
                <Switch checked={compare} onCheckedChange={(checked) => setCompare(checked)} />
                Compare
              </label>
            ) : null}
            {onRangeChange ? (
              <DateRangePickerInput
                className="max-sm:w-full sm:w-68"
                clearable={false}
                triggerClassName="text-sm/5"
                onValueChange={(next) => {
                  if (next?.from && next.to) onRangeChange(next)
                }}
                {...(rangePresets ? { presets: rangePresets } : {})}
                value={range}
              />
            ) : null}
            {actions}
          </div>
        </header>

        <div
          aria-busy={loading || undefined}
          className={cn(
            "flex flex-col gap-4 transition-opacity duration-160 motion-reduce:transition-none",
            loading && "opacity-60"
          )}
        >
          <Tabs.Root
            className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
            onValueChange={(value) => setSelected(value as string)}
            value={active}
          >
            <Tabs.List
              activateOnFocus
              aria-label="Key figures"
              className="grid grid-cols-2 gap-px bg-border @3xl:grid-flow-col @3xl:auto-cols-fr @3xl:grid-cols-none"
            >
              {metrics.map((metric) => (
                <Tabs.Tab
                  className="group/kpi relative flex min-w-0 cursor-pointer flex-col items-start gap-1 bg-card p-4 text-start outline-none focus-visible:z-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-active:after:absolute data-active:after:inset-x-0 data-active:after:bottom-0 data-active:after:h-0.5 data-active:after:bg-primary [@media(hover:hover)]:hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))]"
                  key={metric.id}
                  value={metric.id}
                >
                  <span className="text-sm/5 text-muted-foreground group-data-active/kpi:text-foreground">
                    {metric.label}
                  </span>
                  <span className="text-2xl/8 font-semibold tracking-tight">
                    {formatValue(metric.value, metric.format, locale)}
                  </span>
                  <Delta compare={compare} metric={metric} />
                </Tabs.Tab>
              ))}
            </Tabs.List>
            {metrics.map((metric) => (
              <Tabs.Panel
                className="border-t border-border p-4 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                key={metric.id}
                tabIndex={-1}
                value={metric.id}
              >
                <TrendChart compare={compare} metric={metric} />
              </Tabs.Panel>
            ))}
          </Tabs.Root>
          {children ? <div className="grid gap-4 @3xl:grid-cols-2">{children}</div> : null}
        </div>
      </section>
    </LocaleContext.Provider>
  )
}

function Delta({ metric, compare }: { metric: KpiMetric; compare: boolean }) {
  const locale = React.useContext(LocaleContext)
  const { value, previous, format, goodWhen = "up", caption } = metric
  if (!compare || previous === undefined) {
    return (
      <span data-bcn="kpi-dashboard" className="min-h-4 text-xs/4 text-muted-foreground">
        {caption}
      </span>
    )
  }
  const isPercent = format === "percent"
  // A change from zero has no percentage, and a change of a percentage is in points.
  const change = isPercent ? (value - previous) * 100 : previous === 0 ? null : value / previous - 1
  const flat = change !== null && Math.abs(change) < (isPercent ? 0.05 : 0.0005)
  const up = value > previous
  const text =
    change === null
      ? "New"
      : isPercent
        ? `${formatValue(Math.abs(change), { maximumFractionDigits: 1 }, locale)} pts`
        : formatValue(Math.abs(change), { style: "percent", maximumFractionDigits: 1 }, locale)
  return (
    <span
      data-bcn="kpi-dashboard"
      className="flex min-h-4 flex-wrap items-center gap-x-1.5 text-xs/4 text-muted-foreground"
    >
      {flat || (change === null && value === 0) ? (
        "No change"
      ) : (
        <span
          className={cn(
            "inline-flex items-center gap-0.5 font-medium",
            up === (goodWhen === "up") ? "text-success" : "text-destructive"
          )}
        >
          {up ? (
            <ArrowUpIcon aria-hidden className="size-3" />
          ) : (
            <ArrowDownIcon aria-hidden className="size-3" />
          )}
          <span className="sr-only">{up ? "Up" : "Down"}</span>
          {text}
        </span>
      )}
      <span>
        <span className="sr-only">compared with</span>
        <span aria-hidden>vs</span> {formatValue(previous, format, locale)}
      </span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Trend
 * -----------------------------------------------------------------------------------------------*/

function TrendChart({ metric, compare }: { metric: KpiMetric; compare: boolean }) {
  const locale = React.useContext(LocaleContext)
  const { series, format, label } = metric
  const [index, setIndex] = React.useState<number | null>(null)
  const [asTable, setAsTable] = React.useState(false)
  const hasPrevious = compare && series.some((point) => point.previous !== undefined)
  const values = series.flatMap((point) => [
    point.value,
    ...(hasPrevious && point.previous !== undefined ? [point.previous] : []),
  ])
  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values))
  const low = ticks[0]
  const high = ticks[ticks.length - 1]
  const x = (i: number) => (series.length < 2 ? 50 : (i / (series.length - 1)) * 100)
  const y = (value: number) => 100 - ((value - low) / (high - low)) * 100
  const line = (pick: (point: KpiPoint) => number | undefined) => {
    let path = ""
    let drawing = false
    series.forEach((point, i) => {
      const value = pick(point)
      if (value !== undefined) path += `${drawing ? "L" : "M"}${x(i)} ${y(value)}`
      drawing = value !== undefined
    })
    return path
  }
  const current = line((point) => point.value)
  const point = index === null ? undefined : series[Math.min(index, series.length - 1)]
  const show = (value: number) => formatValue(value, format, locale)
  const labelled = [
    ...new Set([0, 1, 2, 3, 4].map((step) => Math.round((step / 4) * (series.length - 1)))),
  ]

  if (series.length === 0) {
    return (
      <p
        data-bcn="kpi-dashboard"
        className="flex h-64 items-center justify-center text-sm/5 text-muted-foreground"
      >
        No data for this period
      </p>
    )
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = index ?? series.length - 1
    const next = {
      ArrowLeft: Math.max(0, from - 1),
      ArrowRight: Math.min(series.length - 1, from + 1),
      Home: 0,
      End: series.length - 1,
    }[event.key]
    if (event.key === "Escape") setIndex(null)
    if (next === undefined) return
    event.preventDefault()
    setIndex(next)
  }

  return (
    <div data-bcn="kpi-dashboard" className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs/4 text-muted-foreground">
          {hasPrevious ? (
            <>
              <LegendKey className="border-primary">This period</LegendKey>
              <LegendKey className="border-dashed border-muted-foreground">
                Previous period
              </LegendKey>
            </>
          ) : null}
        </div>
        <TableToggle asTable={asTable} label={label} onChange={setAsTable} />
      </div>
      {asTable ? (
        <DataTable
          caption={label}
          columns={["Date", "This period", ...(hasPrevious ? ["Previous period"] : [])]}
          rows={series.map((item) => [
            formatDate(item.date, locale, true),
            show(item.value),
            ...(hasPrevious ? [item.previous === undefined ? "No data" : show(item.previous)] : []),
          ])}
        />
      ) : (
        <div>
          <div className="flex h-56">
            <div
              aria-hidden
              className="relative me-3 shrink-0 text-end text-xs/4 text-muted-foreground tabular-nums"
            >
              {/* Reserves the width of the longest label. */}
              <span className="invisible block h-0">
                {ticks.map((tick) => (
                  <span className="block" key={tick}>
                    {formatAxis(tick, format, locale)}
                  </span>
                ))}
              </span>
              {ticks.map((tick) => (
                <span
                  className="absolute end-0 -translate-y-1/2 whitespace-nowrap"
                  key={tick}
                  style={{ top: `${y(tick)}%` }}
                >
                  {formatAxis(tick, format, locale)}
                </span>
              ))}
            </div>
            <div
              aria-label={`${label} chart. Use the left and right arrow keys to read each day.`}
              className="relative min-w-0 flex-1 touch-pan-y rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              onBlur={() => setIndex(null)}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) setIndex(series.length - 1)
              }}
              onKeyDown={onKeyDown}
              onPointerDown={(event) => setIndex(pointAt(event, series.length))}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setIndex(null)
              }}
              onPointerMove={(event) => setIndex(pointAt(event, series.length))}
              role="group"
              tabIndex={0}
            >
              {ticks.map((tick) => (
                <span
                  aria-hidden
                  className="absolute inset-x-0 h-px bg-border"
                  key={tick}
                  style={{ top: `${y(tick)}%` }}
                />
              ))}
              <svg
                aria-hidden
                className="absolute inset-0 size-full overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 100 100"
              >
                {series.length > 1 ? (
                  <path className="fill-primary/10" d={`${current}L100 ${y(0)}L0 ${y(0)}Z`} />
                ) : null}
                {hasPrevious ? (
                  <path
                    className="fill-none stroke-muted-foreground"
                    d={line((item) => item.previous)}
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                ) : null}
                <path
                  className="fill-none stroke-primary"
                  d={current}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {series.length === 1 ? <Dot x={50} y={y(series[0].value)} /> : null}
              {point && index !== null ? (
                <>
                  <span
                    aria-hidden
                    className="absolute inset-y-0 w-px bg-foreground/40"
                    style={{ left: `${x(index)}%` }}
                  />
                  {hasPrevious && point.previous !== undefined ? (
                    <Dot muted x={x(index)} y={y(point.previous)} />
                  ) : null}
                  <Dot x={x(index)} y={y(point.value)} />
                  <div
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute top-0 z-1 flex w-max flex-col gap-1 rounded-lg border border-border bg-popover px-3 py-2 text-xs/4 text-popover-foreground shadow-md",
                      x(index) > 50 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3"
                    )}
                    style={{ left: `${x(index)}%` }}
                  >
                    <span className="text-muted-foreground">
                      {formatDate(point.date, locale, true)}
                    </span>
                    <LegendKey className="border-primary">
                      <strong className="font-semibold text-popover-foreground">
                        {show(point.value)}
                      </strong>
                      {hasPrevious ? "this period" : null}
                    </LegendKey>
                    {hasPrevious && point.previous !== undefined ? (
                      <LegendKey className="border-dashed border-muted-foreground">
                        <strong className="font-semibold text-popover-foreground">
                          {show(point.previous)}
                        </strong>
                        previous
                      </LegendKey>
                    ) : null}
                  </div>
                </>
              ) : null}
              <span aria-live="polite" className="sr-only">
                {point
                  ? `${formatDate(point.date, locale, true)}: ${show(point.value)}${
                      hasPrevious && point.previous !== undefined
                        ? `, previously ${show(point.previous)}`
                        : ""
                    }`
                  : ""}
              </span>
            </div>
          </div>
          <div aria-hidden className="mt-2 flex text-xs/4 text-muted-foreground">
            <span className="invisible me-3 h-0 shrink-0 tabular-nums">
              {ticks.map((tick) => (
                <span className="block" key={tick}>
                  {formatAxis(tick, format, locale)}
                </span>
              ))}
            </span>
            <div className="relative h-4 min-w-0 flex-1">
              {labelled.map((at, position) => (
                <span
                  className={cn(
                    "absolute whitespace-nowrap",
                    position % 2 === 1 && "@max-xl:hidden",
                    position === 0 && labelled.length > 1
                      ? ""
                      : position === labelled.length - 1 && labelled.length > 1
                        ? "-translate-x-full"
                        : "-translate-x-1/2"
                  )}
                  key={at}
                  style={{ left: `${x(at)}%` }}
                >
                  {formatDate(series[at].date, locale)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function pointAt(event: React.PointerEvent<HTMLElement>, count: number) {
  const box = event.currentTarget.getBoundingClientRect()
  const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  return Math.round(share * (count - 1))
}

function Dot({ x, y, muted = false }: { x: number; y: number; muted?: boolean }) {
  return (
    <span
      data-bcn="kpi-dashboard"
      aria-hidden
      className={cn(
        "absolute size-2.5 -translate-1/2 rounded-full ring-2 ring-card",
        muted ? "bg-muted-foreground" : "bg-primary"
      )}
      style={{ left: `${x}%`, top: `${y}%` }}
    />
  )
}

function LegendKey({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      data-bcn="kpi-dashboard"
      className="inline-flex items-center gap-1.5 text-muted-foreground"
    >
      <span aria-hidden className={cn("w-5 border-t-2", className)} />
      {children}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Cards below the trend
 * -----------------------------------------------------------------------------------------------*/

interface DashboardCardProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

function DashboardCard({
  title,
  description,
  action,
  className,
  children,
}: DashboardCardProps & { children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section
      data-bcn="kpi-dashboard"
      aria-labelledby={id}
      className={cn(
        "@container flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm/5 font-semibold" id={id}>
            {title}
          </h3>
          {description ? <p className="text-xs/4 text-muted-foreground">{description}</p> : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

export interface BreakdownItem {
  label: string
  value: number
  /** A second fact, such as "12 deals". */
  detail?: string
  href?: string
}

export interface BreakdownCardProps extends DashboardCardProps {
  /** Shown in this order: sort by value, or keep a natural order such as pipeline stages. */
  items: BreakdownItem[]
  format?: KpiFormat
}

export function BreakdownCard({ items, format, ...card }: BreakdownCardProps) {
  const locale = React.useContext(LocaleContext)
  const max = Math.max(0, ...items.map((item) => item.value))
  return (
    <DashboardCard data-bcn="kpi-dashboard" {...card}>
      {items.length ? (
        <ul className="flex flex-col gap-3.5">
          {items.map((item) => (
            <li className="flex flex-col gap-1.5" key={item.label}>
              <div className="flex items-baseline gap-3 text-sm/5">
                {item.href ? (
                  <a
                    className="min-w-0 truncate rounded-sm underline-offset-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:underline"
                    href={item.href}
                  >
                    {item.label}
                  </a>
                ) : (
                  <span className="min-w-0 truncate">{item.label}</span>
                )}
                {item.detail ? (
                  <span className="ms-auto shrink-0 text-xs/4 text-muted-foreground tabular-nums">
                    {item.detail}
                  </span>
                ) : null}
                <span
                  className={cn("shrink-0 font-medium tabular-nums", !item.detail && "ms-auto")}
                >
                  {formatValue(item.value, format, locale)}
                </span>
              </div>
              <span aria-hidden className="h-2 overflow-hidden rounded-e-sm bg-muted">
                <span
                  className="block h-full rounded-e-sm bg-primary transition-[width] duration-220 motion-reduce:transition-none"
                  style={{ width: `${max > 0 ? Math.max(0, item.value / max) * 100 : 0}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-sm/5 text-muted-foreground">No data for this period</p>
      )}
    </DashboardCard>
  )
}

export interface ForecastPeriod {
  label: string
  /** What you expect, such as won deals plus weighted open ones. */
  committed: number
  /** Everything that could close. Includes `committed`. */
  best: number
  /** Marks the period we're in. */
  current?: boolean
}

export interface ForecastCardProps extends DashboardCardProps {
  periods: ForecastPeriod[]
  format?: KpiFormat
  committedLabel?: string
  bestLabel?: string
}

export function ForecastCard({
  periods,
  format,
  committedLabel = "Committed",
  bestLabel = "Best case",
  action,
  ...card
}: ForecastCardProps) {
  const locale = React.useContext(LocaleContext)
  const [asTable, setAsTable] = React.useState(false)
  const ticks = niceTicks(0, Math.max(0, ...periods.map((period) => period.best)))
  const high = ticks[ticks.length - 1]
  const show = (value: number) => formatValue(value, format, locale)
  return (
    <DashboardCard
      data-bcn="kpi-dashboard"
      {...card}
      action={
        <div className="flex items-center gap-2">
          {action}
          <TableToggle asTable={asTable} label={card.title} onChange={setAsTable} />
        </div>
      }
    >
      {asTable ? (
        <DataTable
          caption={card.title}
          columns={["Period", committedLabel, bestLabel]}
          rows={periods.map((period) => [period.label, show(period.committed), show(period.best)])}
        />
      ) : (
        <>
          <div className="relative flex h-44 items-stretch justify-between">
            {ticks.map((tick) => (
              <span
                aria-hidden
                className="absolute inset-x-0 flex h-px items-end bg-border"
                key={tick}
                style={{ bottom: `${(tick / high) * 100}%` }}
              >
                {tick > 0 ? (
                  <span className="absolute start-0 top-full pt-0.5 text-[0.6875rem]/4 text-muted-foreground tabular-nums">
                    {formatAxis(tick, format, locale)}
                  </span>
                ) : null}
              </span>
            ))}
            <span className="w-10 shrink-0" />
            {periods.map((period) => (
              <Tooltip key={period.label}>
                <TooltipTrigger
                  aria-label={`${period.label}: ${committedLabel} ${show(period.committed)}, ${bestLabel} ${show(period.best)}`}
                  className="group/bar relative flex h-full min-w-0 flex-1 cursor-default flex-col items-center justify-end rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-ring"
                  render={<button type="button" />}
                >
                  <span
                    className="flex w-6 max-w-[70%] flex-col justify-end gap-0.5 transition-opacity duration-100 group-hover/bar:opacity-85 motion-reduce:transition-none"
                    style={{ height: `${(period.best / high) * 100}%` }}
                  >
                    <span className="min-h-0 flex-1 rounded-t-sm bg-primary/35" />
                    <span
                      className={cn(
                        "shrink-0 bg-primary",
                        period.committed >= period.best && "rounded-t-sm"
                      )}
                      style={{
                        height: `${period.best > 0 ? Math.min(1, period.committed / period.best) * 100 : 0}%`,
                      }}
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {period.label}: {show(period.committed)} of {show(period.best)}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
          <div
            aria-hidden
            className="-mt-2 flex justify-between text-center text-xs/4 text-muted-foreground"
          >
            <span className="w-10 shrink-0" />
            {periods.map((period) => (
              <span
                className={cn(
                  "min-w-0 flex-1 truncate",
                  period.current && "font-medium text-foreground"
                )}
                key={period.label}
              >
                {period.label}
              </span>
            ))}
          </div>
          <div aria-hidden className="flex flex-wrap gap-4 text-xs/4 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-primary" />
              {committedLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-primary/35" />
              {bestLabel}
            </span>
          </div>
        </>
      )}
    </DashboardCard>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Shared
 * -----------------------------------------------------------------------------------------------*/

interface TableToggleProps {
  label: string
  asTable: boolean
  onChange: (asTable: boolean) => void
}

function TableToggle({ label, asTable, onChange }: TableToggleProps) {
  const text = asTable ? `Show ${label} as a chart` : `Show ${label} as a table`
  return (
    <Button
      data-bcn="kpi-dashboard"
      aria-label={text}
      className="shrink-0 text-muted-foreground"
      onClick={() => onChange(!asTable)}
      size="icon-sm"
      title={text}
      variant="ghost"
    >
      {asTable ? <ChartLineIcon /> : <TableIcon />}
    </Button>
  )
}

function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string
  columns: string[]
  rows: string[][]
}) {
  return (
    <div
      data-bcn="kpi-dashboard"
      aria-label={caption}
      className="max-h-62 overflow-auto rounded-lg border border-border outline-none focus-visible:outline-2 focus-visible:outline-ring"
      role="region"
      tabIndex={0}
    >
      <table className="w-full text-sm/5">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-muted text-xs/4 text-muted-foreground">
          <tr>
            {columns.map((column, index) => (
              <th
                className={cn("px-3 py-2 font-medium", index ? "text-end" : "text-start")}
                key={column}
                scope="col"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th className="px-3 py-2 text-start font-normal whitespace-nowrap" scope="row">
                {name}
              </th>
              {cells.map((cell, index) => (
                <td className="px-3 py-2 text-end tabular-nums" key={index}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const PRESET_FORMATS: Record<string, Intl.NumberFormatOptions> = {
  number: { maximumFractionDigits: 0 },
  compact: { notation: "compact", maximumFractionDigits: 1 },
  percent: { style: "percent", maximumFractionDigits: 1 },
}

function options(format: KpiFormat = "number") {
  return typeof format === "string" ? PRESET_FORMATS[format] : format
}

function formatValue(value: number, format: KpiFormat | undefined, locale: string) {
  const base = options(format)
  // Node and browsers disagree on the default for compact currency.
  const digits = base.notation === "compact" ? { minimumFractionDigits: 0 } : {}
  return new Intl.NumberFormat(locale, { ...digits, ...base }).format(value)
}

function formatAxis(value: number, format: KpiFormat | undefined, locale: string) {
  const base = options(format)
  const compact = base.notation === "compact" || Math.abs(value) >= 10_000
  return new Intl.NumberFormat(locale, {
    ...base,
    minimumFractionDigits: 0,
    maximumFractionDigits: base.style === "percent" ? 1 : compact || Math.abs(value) < 10 ? 1 : 0,
    ...(compact ? { notation: "compact" as const } : {}),
  }).format(value)
}

/** Formats `YYYY-MM-DD` without shifting it into another time zone. */
function formatDate(day: string, locale: string, long = false) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    ...(long ? { year: "numeric" as const } : {}),
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`))
}

/** Four or so round steps that cover the data and always include zero. */
function niceTicks(low: number, high: number) {
  const span = high - low || 1
  const rough = span / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5, 10].find((size) => size * power >= rough) ?? 10) * power
  const first = Math.floor(low / step)
  const last = Math.max(first + 1, Math.ceil(high / step))
  // Multiplying whole steps, then rounding, avoids 0.30000000000000004.
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12))
  )
}
