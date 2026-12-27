"use client"

import * as React from "react"
import { PlusIcon, Trash2Icon, UserRoundIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  type ResourceColumn,
  type ResourceFilter,
  ResourceTable,
  type ResourceView,
} from "@/components/ui/resource-table"

interface Contact {
  id: string
  name: string
  email: string
  company: string
  status: "lead" | "active" | "customer" | "churned"
  owner: string | null
  tags: string[]
  value: number
  lastContacted: Date | null
}

const statuses = {
  lead: { label: "Lead", variant: "info-outline" },
  active: { label: "Active", variant: "warning-outline" },
  customer: { label: "Customer", variant: "success-outline" },
  churned: { label: "Churned", variant: "secondary" },
} as const

const first = ["Amara", "Tomás", "Ingrid", "Kofi", "Yuki", "Leila", "Marek", "Sofia", "Dev"]
const last = ["Osei", "Lindqvist", "Marchetti", "Tanaka", "Haddad", "Novak", "Reyes"]
const companies = ["Northwind Traders", "Lumen Health", "Brightside Co-op", "Harbor Freight Lines"]
const owners = ["Maya Okafor", "Jonas Weber", "Priya Nair", null]
const tags = ["Newsletter", "Champion", "Decision maker"]

const seed: Contact[] = Array.from({ length: 37 }, (_, index) => {
  const name = `${first[index % first.length]} ${last[index % last.length]}`
  return {
    id: `contact-${index + 1}`,
    name,
    email: `${name.split(" ")[0].normalize("NFD").replace(/\W/g, "").toLowerCase()}${index + 1}@example.com`,
    company: companies[(index * 3) % companies.length],
    status: (["lead", "active", "customer", "customer", "churned"] as const)[index % 5],
    owner: owners[(index * 5) % owners.length],
    tags: tags.filter((_, tag) => (index + tag) % 3 === 0),
    value: ((index * 7919) % 480) * 100,
    lastContacted: index % 6 === 5 ? null : new Date(Date.UTC(2026, 11, 20 - ((index * 3) % 60))),
  }
})

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})
const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

const columns: ResourceColumn<Contact>[] = [
  {
    id: "name",
    header: "Name",
    width: 220,
    hideable: false,
    value: (contact) => contact.name,
    cell: (contact) => (
      <a className="block min-w-0 rounded-sm" href={`#${contact.id}`}>
        <span className="block truncate font-medium hover:underline">{contact.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{contact.email}</span>
      </a>
    ),
  },
  { id: "company", header: "Company", width: 180, value: (contact) => contact.company },
  {
    id: "status",
    header: "Status",
    width: 120,
    value: (contact) => statuses[contact.status].label,
    cell: (contact) => (
      <Badge variant={statuses[contact.status].variant}>{statuses[contact.status].label}</Badge>
    ),
  },
  { id: "owner", header: "Owner", width: 150, value: (contact) => contact.owner },
  {
    id: "value",
    header: "Open value",
    width: 130,
    align: "end",
    value: (contact) => contact.value,
    cell: (contact) => money.format(contact.value),
  },
  {
    id: "lastContacted",
    header: "Last contacted",
    width: 150,
    value: (contact) => contact.lastContacted,
    cell: (contact) => (contact.lastContacted ? day.format(contact.lastContacted) : "Never"),
  },
  {
    id: "tags",
    header: "Tags",
    sortable: false,
    defaultHidden: true,
    value: (contact) => contact.tags.join(", "),
  },
  { id: "email", header: "Email", width: 220, defaultHidden: true, value: (c) => c.email },
]

const filters: ResourceFilter<Contact>[] = [
  {
    id: "status",
    label: "Status",
    options: Object.entries(statuses).map(([value, { label }]) => ({ value, label })),
    getValue: (contact) => contact.status,
  },
  {
    id: "owner",
    label: "Owner",
    options: [
      ...owners.flatMap((owner) => (owner ? [{ value: owner, label: owner }] : [])),
      { value: "", label: "No owner" },
    ],
    getValue: (contact) => contact.owner,
  },
  {
    id: "tags",
    label: "Tags",
    options: tags.map((tag) => ({ value: tag, label: tag })),
    getValue: (contact) => contact.tags,
  },
]

const wait = () => new Promise((resolve) => setTimeout(resolve, 700))

export default function ResourceTablePreview() {
  const [contacts, setContacts] = React.useState(seed)
  const [views, setViews] = React.useState<ResourceView[]>([
    {
      id: "customers",
      name: "Top customers",
      locked: true,
      state: { filters: { status: ["customer"] }, sorting: [{ id: "value", desc: true }] },
    },
    { id: "unassigned", name: "Unassigned", state: { filters: { owner: [""] } } },
  ])
  const count = (rows: Contact[]) => `${rows.length} ${rows.length === 1 ? "contact" : "contacts"}`

  return (
    <ResourceTable
      actions={
        <Button>
          <PlusIcon aria-hidden />
          New contact
        </Button>
      }
      bulkActions={[
        {
          id: "assign",
          label: "Assign to me",
          icon: <UserRoundIcon aria-hidden />,
          onRun: async (rows) => {
            await wait()
            const ids = new Set(rows.map((row) => row.id))
            setContacts((list) =>
              list.map((item) => (ids.has(item.id) ? { ...item, owner: "Maya Okafor" } : item))
            )
          },
        },
        {
          id: "delete",
          label: "Delete",
          icon: <Trash2Icon aria-hidden />,
          destructive: true,
          confirm: (rows) => ({
            title: `Delete ${count(rows)}?`,
            description: "They are removed for everyone in the workspace. This can’t be undone.",
          }),
          onRun: async (rows) => {
            await wait()
            const ids = new Set(rows.map((row) => row.id))
            setContacts((list) => list.filter((item) => !ids.has(item.id)))
          },
        },
      ]}
      className="max-w-5xl"
      columns={columns}
      description="Everyone your team is talking to."
      filters={filters}
      getRowId={(contact) => contact.id}
      getRowLabel={(contact) => contact.name}
      onViewsChange={setViews}
      rows={contacts}
      searchPlaceholder="Search contacts"
      title="Contacts"
      views={views}
    />
  )
}
