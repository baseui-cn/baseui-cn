"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectFilterProvider,
  SelectItem,
  SelectSearch,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "nl", label: "Netherlands" },
  { value: "es", label: "Spain" },
  { value: "gb", label: "United Kingdom" },
]

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "hi", label: "Hindi" },
  { value: "ja", label: "Japanese" },
  { value: "pt", label: "Portuguese" },
  { value: "es", label: "Spanish" },
]

function renderLanguages(value: string[]) {
  if (value.length === 0) return "Select languages"
  const first = languages.find((language) => language.value === value[0])?.label
  return value.length > 1 ? `${first} (+${value.length - 1} more)` : first
}

function SelectFilterPreview() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      <Field className="w-52">
        <FieldLabel>Country</FieldLabel>
        <SelectFilterProvider>
          <Select items={countries}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent
              search={<SelectSearch aria-label="Filter countries" placeholder="e.g. Japan" />}
              empty="No countries found."
            >
              {countries.map((country) => (
                <SelectItem key={country.value} value={country.value}>
                  {country.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SelectFilterProvider>
      </Field>
      <Field className="w-52">
        <FieldLabel>Languages</FieldLabel>
        <SelectFilterProvider>
          <Select multiple items={languages} defaultValue={["en"]}>
            <SelectTrigger className="w-full">
              <SelectValue>{renderLanguages}</SelectValue>
            </SelectTrigger>
            <SelectContent
              search={<SelectSearch aria-label="Filter languages" placeholder="e.g. French" />}
              empty="No languages found."
            >
              {languages.map((language) => (
                <SelectItem key={language.value} value={language.value}>
                  {language.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SelectFilterProvider>
      </Field>
    </div>
  )
}

const people = [
  { value: "ava", label: "Ava Patel", role: "Design" },
  { value: "ben", label: "Ben Okafor", role: "Engineering" },
  { value: "chen", label: "Chen Wei", role: "Engineering" },
  { value: "diego", label: "Diego Ramos", role: "Product" },
  { value: "emma", label: "Emma Larsen", role: "Support" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
}

function SelectFilterLabelPreview() {
  return (
    <Field className="w-60">
      <FieldLabel>Assignee</FieldLabel>
      <SelectFilterProvider>
        <Select items={people}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Unassigned" />
          </SelectTrigger>
          <SelectContent
            search={<SelectSearch aria-label="Filter people" placeholder="Search people" />}
            empty="Nobody matches."
          >
            {people.map((person) => (
              <SelectItem key={person.value} value={person.value} label={person.label}>
                <Avatar size="xs">
                  <AvatarFallback>{initials(person.label)}</AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{person.label}</span>
                  <span className="text-xs text-muted-foreground">{person.role}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SelectFilterProvider>
    </Field>
  )
}

const dialCodes = [
  { value: "au", label: "Australia +61" },
  { value: "ca", label: "Canada +1" },
  { value: "de", label: "Germany +49" },
  { value: "in", label: "India +91" },
  { value: "jp", label: "Japan +81" },
  { value: "gb", label: "United Kingdom +44" },
  { value: "us", label: "United States +1" },
]

// Digits match the dial code; letters match the start of a word in the name.
function matchCountry(text: string, query: string) {
  const q = query.toLowerCase().replace(/^\+/, "")
  if (/^\d+$/.test(q)) return text.includes(`+${q}`)
  return text
    .toLowerCase()
    .split(/\s+/)
    .some((word) => word.startsWith(q))
}

function SelectFilterCustomPreview() {
  return (
    <Field className="w-60">
      <FieldLabel>Country code</FieldLabel>
      <SelectFilterProvider filter={matchCountry}>
        <Select items={dialCodes} defaultValue="in">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            search={<SelectSearch aria-label="Filter by country or code" placeholder="e.g. +44" />}
            empty="No country found."
          >
            {dialCodes.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SelectFilterProvider>
    </Field>
  )
}

function SelectFilterFormPreview() {
  const [saved, setSaved] = React.useState<string[] | null>(null)

  return (
    <Form
      className="w-full max-w-60"
      onFormSubmit={(values) => {
        const raw = (values as Record<string, unknown>).languages
        setSaved(Array.isArray(raw) ? raw.map(String) : [])
      }}
    >
      <Field
        name="languages"
        validate={(value) =>
          Array.isArray(value) && value.length > 0 ? null : "Pick at least one language."
        }
      >
        <FieldLabel>Languages</FieldLabel>
        <SelectFilterProvider>
          <Select multiple items={languages} name="languages" defaultValue={[] as string[]}>
            <SelectTrigger className="w-full">
              <SelectValue>{renderLanguages}</SelectValue>
            </SelectTrigger>
            <SelectContent
              search={<SelectSearch aria-label="Filter languages" placeholder="e.g. French" />}
              empty="No languages found."
            >
              {languages.map((language) => (
                <SelectItem key={language.value} value={language.value}>
                  {language.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SelectFilterProvider>
        <FieldError />
      </Field>
      <Button type="submit" className="w-full">
        Save
      </Button>
      {saved ? <p className="text-sm text-success">Saved: {saved.join(", ")}</p> : null}
    </Form>
  )
}

export const selectFilterPreviewMap: Record<string, React.ComponentType> = {
  "select-filter": SelectFilterPreview,
  "select-filter-label": SelectFilterLabelPreview,
  "select-filter-custom": SelectFilterCustomPreview,
  "select-filter-form": SelectFilterFormPreview,
}
