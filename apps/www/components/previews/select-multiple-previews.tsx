"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectFilterProvider,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSearch,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const channels = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push notifications" },
  { value: "sms", label: "SMS" },
  { value: "slack", label: "Slack" },
  { value: "webhook", label: "Webhook" },
]

function summarize(selected: string[], items: { value: string; label: string }[], empty: string) {
  if (selected.length === 0) return empty
  const first = items.find((item) => item.value === selected[0])?.label
  return selected.length === 1 ? first : `${first} +${selected.length - 1} more`
}

function SelectMultiplePreview() {
  const [value, setValue] = React.useState<string[]>(["email", "slack"])

  return (
    <div className="flex flex-col gap-2">
      <Select multiple items={channels} value={value} onValueChange={setValue}>
        <SelectTrigger className="w-64" aria-label="Notification channels">
          <SelectValue>
            {(selected: string[]) => summarize(selected, channels, "Choose channels")}
          </SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {channels.map((channel) => (
            <SelectItem key={channel.value} value={channel.value}>
              {channel.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        {value.length} of {channels.length} channels on
      </p>
    </div>
  )
}

const tags = [
  { value: "react", label: "React" },
  { value: "typescript", label: "TypeScript" },
  { value: "tailwind", label: "Tailwind CSS" },
  { value: "base-ui", label: "Base UI" },
  { value: "nextjs", label: "Next.js" },
  { value: "vite", label: "Vite" },
  { value: "testing", label: "Testing" },
  { value: "a11y", label: "Accessibility" },
  { value: "design-systems", label: "Design systems" },
  { value: "performance", label: "Performance" },
]

function SelectMultipleBadgesPreview() {
  const [value, setValue] = React.useState<string[]>(["react", "base-ui", "tailwind"])
  const maxShown = 2

  return (
    <SelectFilterProvider autoHighlight>
      <Select multiple items={tags} value={value} onValueChange={setValue}>
        <SelectTrigger className="h-auto min-h-9 w-72 py-1" aria-label="Topics">
          <SelectValue className="flex-wrap gap-1">
            {(selected: string[]) =>
              selected.length === 0 ? (
                <span className="text-muted-foreground">Add topics</span>
              ) : (
                <>
                  {selected.slice(0, maxShown).map((item) => (
                    <Badge key={item} variant="secondary">
                      {tags.find((tag) => tag.value === item)?.label}
                    </Badge>
                  ))}
                  {selected.length > maxShown ? (
                    <Badge variant="outline">+{selected.length - maxShown}</Badge>
                  ) : null}
                </>
              )
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          search={<SelectSearch placeholder="Search topics" aria-label="Search topics" />}
          empty="No topics found."
        >
          {tags.map((tag) => (
            <SelectItem key={tag.value} value={tag.value}>
              {tag.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SelectFilterProvider>
  )
}

const people = [
  { value: "ava", label: "Ava Patel", role: "Design" },
  { value: "ben", label: "Ben Okafor", role: "Engineering" },
  { value: "chen", label: "Chen Wei", role: "Engineering" },
  { value: "diego", label: "Diego Ramos", role: "Product" },
  { value: "emma", label: "Emma Larsen", role: "Support" },
  { value: "farah", label: "Farah Khan", role: "Engineering" },
  { value: "gus", label: "Gus Moreau", role: "Marketing" },
]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
}

function SelectAssigneesPreview() {
  const [value, setValue] = React.useState<string[]>(["chen"])

  return (
    <SelectFilterProvider autoHighlight>
      <Select multiple items={people} value={value} onValueChange={setValue}>
        <SelectTrigger className="w-64" aria-label="Assignees">
          <SelectValue>
            {(selected: string[]) =>
              selected.length === 0 ? (
                <span className="text-muted-foreground">Unassigned</span>
              ) : (
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex -space-x-1.5">
                    {selected.slice(0, 3).map((item) => (
                      <Avatar key={item} size="xs" className="ring-2 ring-background">
                        <AvatarFallback>
                          {initials(people.find((person) => person.value === item)?.label ?? "")}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                  </span>
                  <span className="truncate">{summarize(selected, people, "Unassigned")}</span>
                </span>
              )
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          search={<SelectSearch placeholder="Assign to..." aria-label="Search people" />}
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
  )
}

const dialCodes = [
  { value: "au", label: "Australia", code: "+61" },
  { value: "br", label: "Brazil", code: "+55" },
  { value: "ca", label: "Canada", code: "+1" },
  { value: "de", label: "Germany", code: "+49" },
  { value: "in", label: "India", code: "+91" },
  { value: "jp", label: "Japan", code: "+81" },
  { value: "mx", label: "Mexico", code: "+52" },
  { value: "ng", label: "Nigeria", code: "+234" },
  { value: "gb", label: "United Kingdom", code: "+44" },
  { value: "us", label: "United States", code: "+1" },
]

const dialItems = dialCodes.map((item) => ({ ...item, label: `${item.label} ${item.code}` }))

// Digits match the dial code; letters match the start of any word in the country name.
function matchCountry(text: string, query: string) {
  const q = query.toLowerCase().replace(/^\+/, "")
  if (/^\d+$/.test(q)) return text.includes(`+${q}`)
  return text
    .toLowerCase()
    .split(/\s+/)
    .some((word) => word.startsWith(q))
}

function SelectCustomFilterPreview() {
  return (
    <SelectFilterProvider filter={matchCountry} autoHighlight>
      <Select items={dialItems} defaultValue="in">
        <SelectTrigger className="w-64" aria-label="Country code">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          search={
            <SelectSearch placeholder="Country or +code" aria-label="Search country or dial code" />
          }
          empty="No country found."
        >
          {dialCodes.map((item) => (
            <SelectItem key={item.value} value={item.value} label={`${item.label} ${item.code}`}>
              <span className="flex-1 truncate">{item.label}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{item.code}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SelectFilterProvider>
  )
}

const languages = {
  Popular: ["English", "Spanish", "Mandarin", "Hindi", "Arabic"],
  European: ["French", "German", "Italian", "Polish", "Portuguese", "Dutch", "Swedish"],
  Asian: ["Japanese", "Korean", "Thai", "Vietnamese", "Indonesian", "Tamil", "Punjabi"],
}

function SelectFormPreview() {
  const [submitted, setSubmitted] = React.useState<string[] | null>(null)

  return (
    <Form
      className="w-full max-w-xs"
      onFormSubmit={(values) => {
        const raw = (values as Record<string, unknown>).languages
        setSubmitted(Array.isArray(raw) ? raw.map(String) : raw ? [String(raw)] : [])
      }}
    >
      <Field
        name="languages"
        validate={(value) =>
          Array.isArray(value) && value.length > 0 ? null : "Pick at least one language."
        }
      >
        <FieldLabel>Languages you speak</FieldLabel>
        <SelectFilterProvider>
          <Select multiple name="languages" defaultValue={[] as string[]}>
            <SelectTrigger className="w-full">
              <SelectValue>
                {(selected: string[]) =>
                  selected.length === 0
                    ? "Select languages"
                    : selected.length <= 2
                      ? selected.join(", ")
                      : `${selected.slice(0, 2).join(", ")} +${selected.length - 2}`
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              search={<SelectSearch placeholder="Search languages" aria-label="Search languages" />}
              empty="No languages found."
            >
              {Object.entries(languages).map(([group, items], index) => (
                <React.Fragment key={group}>
                  {index > 0 ? <SelectSeparator /> : null}
                  <SelectGroup>
                    <SelectLabel>{group}</SelectLabel>
                    {items.map((language) => (
                      <SelectItem key={language} value={language}>
                        {language}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>
        </SelectFilterProvider>
        <FieldDescription>Used to match you with reviewers.</FieldDescription>
        <FieldError />
      </Field>
      <Button type="submit" className="w-full">
        Save
      </Button>
      {submitted ? <p className="text-sm text-success">Saved: {submitted.join(", ")}</p> : null}
    </Form>
  )
}

export const selectMultiplePreviewMap: Record<string, React.ComponentType> = {
  "select-multiple": SelectMultiplePreview,
  "select-multiple-badges": SelectMultipleBadgesPreview,
  "select-assignees": SelectAssigneesPreview,
  "select-custom-filter": SelectCustomFilterPreview,
  "select-form-multiple": SelectFormPreview,
}
