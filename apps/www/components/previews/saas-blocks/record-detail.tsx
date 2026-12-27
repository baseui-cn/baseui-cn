"use client"

import * as React from "react"
import {
  ArrowRightLeftIcon,
  CalendarIcon,
  CopyPlusIcon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  StickyNoteIcon,
  Trash2Icon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  RecordDetail,
  type RecordField,
  RecordFields,
  RecordStages,
  RecordTimeline,
  type RecordTimelineEntry,
  type RecordTimelineKind,
  RelatedRecords,
} from "@/components/ui/record-detail"

const kinds: RecordTimelineKind[] = [
  { id: "note", label: "Note", icon: <StickyNoteIcon />, compose: "Write a note for your team" },
  { id: "call", label: "Call", icon: <PhoneIcon />, compose: "What did you talk about?" },
  {
    id: "meeting",
    label: "Meeting",
    icon: <CalendarIcon />,
    compose: "What was decided, and who does what?",
  },
  { id: "email", label: "Email", icon: <MailIcon /> },
  { id: "stage", label: "Stage", icon: <ArrowRightLeftIcon /> },
]

const seed: RecordTimelineEntry[] = [
  {
    id: "1",
    kind: "email",
    at: "2026-12-22T15:40:00Z",
    actor: { name: "Dana Reyes" },
    action: "replied to “Renewal terms”",
    body: "Thanks, the three-year option looks good. Can you confirm the price holds if we add 20 seats in March?",
  },
  {
    id: "2",
    kind: "stage",
    at: "2026-12-22T09:12:00Z",
    actor: { name: "Maya Okafor" },
    action: "moved the deal from Demo to Proposal",
  },
  {
    id: "3",
    kind: "call",
    at: "2026-12-18T13:05:00Z",
    actor: { name: "Maya Okafor" },
    action: "called Dana Reyes",
    body: "Budget is approved for next year. Legal needs the data processing terms before they sign.",
  },
  {
    id: "4",
    kind: "note",
    at: "2026-12-10T10:30:00Z",
    actor: { name: "Jonas Weber" },
    action: "added a note",
    body: "They compared us with two other vendors. Reporting was the reason they stayed.",
  },
]

const stages = [
  { id: "qualified", name: "Qualified", hint: "Nov 28" },
  { id: "demo", name: "Demo", hint: "Dec 8" },
  { id: "proposal", name: "Proposal", hint: "Since Dec 22" },
  { id: "negotiation", name: "Negotiation" },
  { id: "won", name: "Won" },
]

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms))

export default function RecordDetailPreview() {
  const [stage, setStage] = React.useState("proposal")
  const [entries, setEntries] = React.useState(seed)
  const [values, setValues] = React.useState<Record<string, string>>({
    owner: "maya",
    close: "2027-01-15",
    source: "referral",
    email: "dana@lumen.example",
    next: "Send the data processing terms",
    id: "DEAL-2048",
  })
  const fields: RecordField[] = [
    {
      id: "owner",
      label: "Owner",
      value: values.owner,
      type: "select",
      options: [
        { value: "maya", label: "Maya Okafor" },
        { value: "jonas", label: "Jonas Weber" },
        { value: "priya", label: "Priya Nair" },
      ],
    },
    {
      id: "close",
      label: "Close date",
      value: values.close,
      type: "date",
      display:
        values.close &&
        new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(
          new Date(values.close)
        ),
    },
    {
      id: "source",
      label: "Source",
      value: values.source,
      type: "select",
      options: [
        { value: "referral", label: "Referral" },
        { value: "inbound", label: "Inbound" },
        { value: "event", label: "Event" },
      ],
    },
    { id: "email", label: "Email", value: values.email, type: "email", copyable: true },
    { id: "next", label: "Next step", value: values.next },
    { id: "id", label: "Deal ID", value: values.id, copyable: true, readOnly: true },
  ]

  return (
    <RecordDetail
      actions={
        <>
          <Button variant="outline">Mark lost</Button>
          <Button>Mark won</Button>
        </>
      }
      aside={
        <>
          <RecordFields
            fields={fields}
            onSave={async (id, value) => {
              await wait()
              if (id === "email" && !value.includes("@"))
                throw new Error("Enter an email address like name@example.com.")
              setValues((current) => ({ ...current, [id]: value }))
            }}
          />
          <RelatedRecords
            action={
              <Button aria-label="Add person" size="icon-sm" variant="ghost">
                <PlusIcon aria-hidden />
              </Button>
            }
            avatars
            limit={2}
            records={[
              { id: "a", name: "Dana Reyes", description: "Head of Operations", href: "#dana" },
              { id: "b", name: "Tomás Lind", description: "Finance", href: "#tomas" },
              { id: "c", name: "Ingrid Novak", description: "Legal", href: "#ingrid" },
            ]}
            title="People"
          />
        </>
      }
      back={{ label: "Sales pipeline", href: "#pipeline" }}
      badge={<Badge variant="info-outline">Open</Badge>}
      banner={
        <RecordStages
          current={stage}
          onChange={async (next) => {
            await wait()
            if (next === "won")
              throw new Error("Add a signed contract before you mark this as won.")
            setStage(next)
          }}
          stages={stages}
        />
      }
      className="max-w-5xl"
      facts={[
        { label: "Value", value: "$48,000" },
        { label: "Probability", value: "60%" },
        { label: "Weighted", value: "$28,800" },
        { label: "Company", value: "Lumen Health" },
      ]}
      menu={[
        { label: "Duplicate", icon: <CopyPlusIcon />, onSelect: () => {} },
        { label: "Delete deal", icon: <Trash2Icon />, destructive: true, onSelect: () => {} },
      ]}
      tabs={[
        {
          id: "activity",
          label: "Activity",
          content: (
            <RecordTimeline
              entries={entries}
              kinds={kinds}
              onAdd={async ({ kind, body }) => {
                await wait()
                if (body === "fail") throw new Error("The entry was not saved. Try again.")
                const action = {
                  note: "added a note",
                  call: "logged a call",
                  meeting: "logged a meeting",
                }[kind]
                setEntries((list) => [
                  {
                    id: crypto.randomUUID(),
                    kind,
                    at: new Date(),
                    actor: { name: "Maya Okafor" },
                    action: action ?? "added an entry",
                    body,
                  },
                  ...list,
                ])
              }}
            />
          ),
        },
        {
          id: "deals",
          label: "Other deals",
          count: 2,
          content: (
            <RelatedRecords
              records={[
                {
                  id: "1",
                  name: "Pilot for two clinics",
                  description: "Closed Mar 2026",
                  href: "#pilot",
                  meta: <Badge variant="success-outline">Won</Badge>,
                },
                {
                  id: "2",
                  name: "Reporting add-on",
                  description: "Closed Aug 2026",
                  href: "#addon",
                  meta: <Badge variant="secondary">Lost</Badge>,
                },
              ]}
              title="Deals with Lumen Health"
            />
          ),
        },
        {
          id: "files",
          label: "Files",
          count: 0,
          content: <p className="text-sm/5 text-muted-foreground">No files yet.</p>,
        },
      ]}
      title="Annual renewal, 40 seats"
    />
  )
}
