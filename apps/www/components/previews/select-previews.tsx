"use client"

import * as React from "react"

import { Phase3SystemPreview } from "@/components/previews/phase3-system-preview"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const fonts = [
  { value: "sans", label: "Sans-serif" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Monospace" },
  { value: "cursive", label: "Cursive" },
]

function SelectDemoPreview() {
  return (
    <Field className="w-56">
      <FieldLabel>Font</FieldLabel>
      <Select items={fonts} defaultValue="sans">
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {fonts.map((font) => (
            <SelectItem key={font.value} value={font.value}>
              {font.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

function SelectLabelingPreview() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Field className="w-56">
        <FieldLabel>Theme</FieldLabel>
        <Select items={themes}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select theme" />
          </SelectTrigger>
          <SelectContent>
            {themes.map((theme) => (
              <SelectItem key={theme.value} value={theme.value}>
                {theme.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>Applies to every page.</FieldDescription>
      </Field>
      {/* mt-6.5 is the label's line height plus the field gap, so both triggers line up. */}
      <Select items={themes}>
        <SelectTrigger className="mt-6.5 w-40" aria-label="Theme">
          <SelectValue placeholder="Theme" />
        </SelectTrigger>
        <SelectContent>
          {themes.map((theme) => (
            <SelectItem key={theme.value} value={theme.value}>
              {theme.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const themes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "nuxt", label: "Nuxt" },
]

function SelectControlledPreview() {
  const [value, setValue] = React.useState<string | null>("next")

  return (
    <div className="flex flex-col gap-2">
      <Select items={frameworks} value={value} onValueChange={setValue}>
        <SelectTrigger className="w-48" aria-label="Framework">
          <SelectValue placeholder="Select framework" />
        </SelectTrigger>
        <SelectContent>
          {frameworks.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        value: <code className="font-mono">{JSON.stringify(value)}</code>
      </p>
    </div>
  )
}

const channels = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push" },
  { value: "sms", label: "SMS" },
  { value: "slack", label: "Slack" },
]

function renderChannels(value: string[]) {
  if (value.length === 0) return "Select channels"
  const first = channels.find((channel) => channel.value === value[0])?.label
  return value.length > 1 ? `${first} (+${value.length - 1} more)` : first
}

function SelectMultiplePreview() {
  return (
    <Field className="w-56">
      <FieldLabel>Notify me by</FieldLabel>
      <Select multiple items={channels} defaultValue={["email"]}>
        <SelectTrigger className="w-full">
          <SelectValue>{renderChannels}</SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {channels.map((channel) => (
            <SelectItem key={channel.value} value={channel.value}>
              {channel.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

const produce = {
  Fruits: ["Apple", "Banana", "Mango"],
  Vegetables: ["Carrot", "Broccoli", "Spinach"],
}

function SelectGroupedPreview() {
  return (
    <Select>
      <SelectTrigger className="w-48" aria-label="Produce">
        <SelectValue placeholder="Select produce" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(produce).map(([group, items], index) => (
          <React.Fragment key={group}>
            {index > 0 ? <SelectSeparator /> : null}
            <SelectGroup>
              <SelectLabel>{group}</SelectLabel>
              {items.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectGroup>
          </React.Fragment>
        ))}
      </SelectContent>
    </Select>
  )
}

function SelectSizesPreview() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Select key={size} items={frameworks} defaultValue="next">
          <SelectTrigger size={size} className="w-36" aria-label={`Framework (${size})`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {frameworks.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  )
}

function SelectDisabledPreview() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select disabled items={frameworks} defaultValue="next">
        <SelectTrigger className="w-44" aria-label="Disabled select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {frameworks.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select items={frameworks}>
        <SelectTrigger className="w-44" aria-label="Select with a disabled item">
          <SelectValue placeholder="One item disabled" />
        </SelectTrigger>
        <SelectContent>
          {frameworks.map((item) => (
            <SelectItem key={item.value} value={item.value} disabled={item.value === "remix"}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export const selectPreviewMap: Record<string, React.ComponentType> = {
  select: SelectDemoPreview,
  "selection-system": Phase3SystemPreview,
  "select-demo": SelectDemoPreview,
  "select-labeling": SelectLabelingPreview,
  "select-controlled": SelectControlledPreview,
  "select-multiple": SelectMultiplePreview,
  "select-grouped": SelectGroupedPreview,
  "select-sizes": SelectSizesPreview,
  "select-disabled": SelectDisabledPreview,
}
