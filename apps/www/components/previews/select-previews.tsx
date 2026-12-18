"use client"

import { Phase3SystemPreview } from "@/components/previews/phase3-system-preview"

import * as React from "react"
import {
  Select,
  SelectContent,
  SelectFilterProvider,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSearch,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function SelectPreview() {
  return (
    <Select>
      <SelectTrigger className="w-64" aria-label="Select a framework">
        <SelectValue placeholder="Select a framework..." />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Frameworks</SelectLabel>
          <SelectItem value="next">Next.js</SelectItem>
          <SelectItem value="remix">Remix</SelectItem>
          <SelectItem value="astro">Astro</SelectItem>
          <SelectItem value="nuxt">Nuxt</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function SelectBasicPreview() {
  return (
    <Select>
      <SelectTrigger className="w-48" aria-label="Pick one">
        <SelectValue placeholder="Pick one..." />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Option A</SelectItem>
        <SelectItem value="b">Option B</SelectItem>
        <SelectItem value="c">Option C</SelectItem>
      </SelectContent>
    </Select>
  )
}

function SelectWithGroupsPreview() {
  return (
    <Select>
      <SelectTrigger className="w-56" aria-label="Select framework">
        <SelectValue placeholder="Select framework..." />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>React</SelectLabel>
          <SelectItem value="next">Next.js</SelectItem>
          <SelectItem value="remix">Remix</SelectItem>
        </SelectGroup>
        <SelectGroup>
          <SelectLabel>Vue</SelectLabel>
          <SelectItem value="nuxt">Nuxt</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function SelectDisabledPreview() {
  return (
    <Select disabled>
      <SelectTrigger className="w-48" aria-label="Disabled select">
        <SelectValue placeholder="Disabled select" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="x">Item</SelectItem>
      </SelectContent>
    </Select>
  )
}

const frameworkItems = [
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
]

function SelectControlledPreview() {
  const [val, setVal] = React.useState("next")
  return (
    <div className="flex flex-col gap-2">
      <Select items={frameworkItems} value={val} onValueChange={(v) => v && setVal(v)}>
        <SelectTrigger className="w-48" aria-label="Select an option">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="next">Next.js</SelectItem>
          <SelectItem value="remix">Remix</SelectItem>
          <SelectItem value="astro">Astro</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">Selected: {val}</p>
    </div>
  )
}

function SelectSizesPreview() {
  return (
    <div className="flex flex-col gap-2">
      <Select>
        <SelectTrigger size="sm" className="w-48" aria-label="Small">
          <SelectValue placeholder="Small" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
          <SelectItem value="b">Option B</SelectItem>
          <SelectItem value="c">Option C</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger className="w-48" aria-label="Default">
          <SelectValue placeholder="Default" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
          <SelectItem value="b">Option B</SelectItem>
          <SelectItem value="c">Option C</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger size="lg" className="w-48" aria-label="Large">
          <SelectValue placeholder="Large" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Option A</SelectItem>
          <SelectItem value="b">Option B</SelectItem>
          <SelectItem value="c">Option C</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

const timezones = [
  {
    region: "Americas",
    zones: [
      { value: "America/Los_Angeles", label: "Los Angeles (UTC-8)" },
      { value: "America/Denver", label: "Denver (UTC-7)" },
      { value: "America/Chicago", label: "Chicago (UTC-6)" },
      { value: "America/New_York", label: "New York (UTC-5)" },
      { value: "America/Sao_Paulo", label: "São Paulo (UTC-3)" },
    ],
  },
  {
    region: "Europe & Africa",
    zones: [
      { value: "Europe/London", label: "London (UTC+0)" },
      { value: "Europe/Berlin", label: "Berlin (UTC+1)" },
      { value: "Africa/Cairo", label: "Cairo (UTC+2)" },
      { value: "Africa/Nairobi", label: "Nairobi (UTC+3)" },
    ],
  },
  {
    region: "Asia & Pacific",
    zones: [
      { value: "Asia/Dubai", label: "Dubai (UTC+4)" },
      { value: "Asia/Kolkata", label: "Kolkata (UTC+5:30)" },
      { value: "Asia/Singapore", label: "Singapore (UTC+8)" },
      { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
      { value: "Australia/Sydney", label: "Sydney (UTC+10)" },
    ],
  },
]

const timezoneItems = timezones.flatMap((group) => group.zones)

function SelectFilterablePreview() {
  return (
    <SelectFilterProvider>
      <Select items={timezoneItems}>
        <SelectTrigger className="w-64" aria-label="Time zone">
          <SelectValue placeholder="Select a time zone" />
        </SelectTrigger>
        <SelectContent
          search={<SelectSearch placeholder="Search time zones" aria-label="Search time zones" />}
          empty="No time zones found."
        >
          {timezones.map((group) => (
            <SelectGroup key={group.region}>
              <SelectLabel>{group.region}</SelectLabel>
              {group.zones.map((zone) => (
                <SelectItem key={zone.value} value={zone.value}>
                  {zone.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </SelectFilterProvider>
  )
}

const labels = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "docs", label: "Documentation" },
  { value: "a11y", label: "Accessibility" },
  { value: "perf", label: "Performance" },
  { value: "design", label: "Design" },
  { value: "good-first-issue", label: "Good first issue" },
]

function SelectFilterableMultiplePreview() {
  const [value, setValue] = React.useState<string[]>(["a11y"])

  return (
    <div className="flex flex-col gap-2">
      <SelectFilterProvider autoHighlight>
        <Select multiple items={labels} value={value} onValueChange={setValue}>
          <SelectTrigger className="w-64" aria-label="Labels">
            <SelectValue>
              {(selected: string[]) =>
                selected.length === 0
                  ? "Add labels"
                  : selected.length === 1
                    ? labels.find((item) => item.value === selected[0])?.label
                    : `${selected.length} labels`
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            search={<SelectSearch placeholder="Filter labels" aria-label="Filter labels" />}
            empty="No labels match."
          >
            {labels.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SelectFilterProvider>
      <p className="text-xs text-muted-foreground">
        Selected: {value.length ? value.join(", ") : "none"}
      </p>
    </div>
  )
}

export const selectPreviewMap: Record<string, React.ComponentType> = {
  "select-filterable": SelectFilterablePreview,
  "select-filterable-multiple": SelectFilterableMultiplePreview,
  select: SelectPreview,
  "selection-system": Phase3SystemPreview,
  "select-demo": SelectPreview,
  "select-basic": SelectBasicPreview,
  "select-with-groups": SelectWithGroupsPreview,
  "select-sizes": SelectSizesPreview,
  "select-disabled": SelectDisabledPreview,
  "select-controlled": SelectControlledPreview,
}
