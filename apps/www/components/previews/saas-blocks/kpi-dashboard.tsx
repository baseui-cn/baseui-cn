"use client"

import * as React from "react"
import {
  BreakdownCard,
  ForecastCard,
  KpiDashboard,
  type KpiMetric,
  type KpiPoint,
} from "@/components/ui/kpi-dashboard"
import type { DateRangeValue } from "@/components/ui/date-picker"

const DAY = 86_400_000
const money: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
}

/** Repeatable sample data: a trend, a weekly rhythm and some noise. */
function createSeries(
  range: Required<DateRangeValue>,
  base: number,
  growth: number,
  seed: number
): KpiPoint[] {
  const start = Date.UTC(range.from.getFullYear(), range.from.getMonth(), range.from.getDate())
  const end = Date.UTC(range.to.getFullYear(), range.to.getMonth(), range.to.getDate())
  const count = Math.round((end - start) / DAY) + 1
  const wave = (day: number) =>
    1 + 0.12 * Math.sin((day * 2 * Math.PI) / 7 + seed) + 0.08 * Math.sin(day * 1.7 * seed)
  return Array.from({ length: count }, (_, i) => ({
    date: new Date(start + i * DAY).toISOString().slice(0, 10),
    value: base * (1 + (growth * i) / count) * wave(i),
    previous: base * 0.88 * (1 + (growth * 0.6 * i) / count) * wave(i + 3),
  }))
}

const sum = (series: KpiPoint[], key: "value" | "previous") =>
  series.reduce((total, point) => total + (point[key] ?? 0), 0)

function createMetrics(range: Required<DateRangeValue>): KpiMetric[] {
  const revenue = createSeries(range, 5400, 0.35, 1.3)
  const deals = createSeries(range, 22, 0.2, 2.1)
  const rate = createSeries(range, 0.34, 0.12, 0.7)
  const cycle = createSeries(range, 31, -0.18, 1.9)
  const mean = (series: KpiPoint[], key: "value" | "previous") => sum(series, key) / series.length
  return [
    {
      id: "revenue",
      label: "Won revenue",
      value: sum(revenue, "value"),
      previous: sum(revenue, "previous"),
      format: money,
      series: revenue,
    },
    {
      id: "deals",
      label: "New deals",
      value: Math.round(sum(deals, "value")),
      previous: Math.round(sum(deals, "previous")),
      series: deals,
    },
    {
      id: "rate",
      label: "Win rate",
      value: mean(rate, "value"),
      previous: mean(rate, "previous"),
      format: "percent",
      series: rate,
    },
    {
      id: "cycle",
      label: "Days to close",
      value: Math.round(mean(cycle, "value")),
      previous: Math.round(mean(cycle, "previous")),
      goodWhen: "down",
      series: cycle,
    },
  ]
}

const initial = { from: new Date(2026, 10, 28), to: new Date(2026, 11, 27) }

export default function KpiDashboardPreview() {
  const [range, setRange] = React.useState<Required<DateRangeValue>>(initial)
  const [shown, setShown] = React.useState(initial)
  const metrics = React.useMemo(() => createMetrics(shown), [shown])
  return (
    <KpiDashboard
      className="max-w-6xl"
      description="How the sales pipeline is doing."
      loading={range !== shown}
      metrics={metrics}
      onRangeChange={(next) => {
        const complete = next as Required<DateRangeValue>
        setRange(complete)
        setTimeout(() => setShown(complete), 500)
      }}
      range={range}
      title="Sales overview"
    >
      <BreakdownCard
        description="Open deal value"
        format={money}
        items={[
          { label: "Qualified", value: 182000, detail: "24 deals" },
          { label: "Demo", value: 146500, detail: "17 deals" },
          { label: "Proposal", value: 233600, detail: "12 deals" },
          { label: "Negotiation", value: 88000, detail: "5 deals" },
        ]}
        title="Pipeline by stage"
      />
      <ForecastCard
        description="By expected close month"
        format={money}
        periods={[
          { label: "Oct", committed: 141000, best: 141000 },
          { label: "Nov", committed: 156000, best: 156000 },
          { label: "Dec", committed: 128000, best: 174000, current: true },
          { label: "Jan", committed: 97000, best: 212000 },
          { label: "Feb", committed: 61000, best: 188000 },
          { label: "Mar", committed: 24000, best: 96000 },
        ]}
        title="Forecast"
      />
    </KpiDashboard>
  )
}
