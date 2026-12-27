"use client"

import * as React from "react"
import {
  ArrowLeftRightIcon,
  KeyRoundIcon,
  MailIcon,
  UserCogIcon,
  WorkflowIcon,
  CreditCardIcon,
} from "lucide-react"
import {
  ActivityLog,
  type ActivityCategory,
  type ActivityEvent,
} from "@/components/ui/activity-log"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const categories: ActivityCategory[] = [
  { id: "deals", label: "Deals", icon: <ArrowLeftRightIcon /> },
  { id: "messages", label: "Messages", icon: <MailIcon /> },
  { id: "members", label: "Members and access", icon: <UserCogIcon /> },
  { id: "security", label: "API keys", icon: <KeyRoundIcon /> },
  { id: "billing", label: "Billing", icon: <CreditCardIcon /> },
]

const HOUR = 3_600_000
const ago = (hours: number) => new Date(Date.now() - hours * HOUR)

const maya = { name: "Maya Okafor" }
const jonas = { name: "Jonas Weber" }
const priya = { name: "Priya Nair" }
const automation = { name: "Renewal workflow", icon: <WorkflowIcon /> }

const createEvents = (): ActivityEvent[] => [
  {
    id: "1",
    at: ago(0.4),
    actor: maya,
    action: "moved",
    target: { label: "Migration from spreadsheets", href: "#deal" },
    category: "deals",
    changes: [
      { field: "Stage", from: "Proposal", to: "Negotiation" },
      { field: "Close date", from: "Jan 22", to: "Jan 8" },
      { field: "Value", from: "$28,000", to: "$32,000" },
    ],
  },
  {
    id: "2",
    at: ago(1.2),
    actor: jonas,
    action: "changed the role of",
    target: { label: "Priya Nair" },
    category: "members",
    tone: "warning",
    changes: [{ field: "Role", from: "Member", to: "Admin" }],
    details: { "IP address": "203.0.113.24", Device: "Chrome on macOS" },
  },
  {
    id: "3",
    at: ago(3),
    actor: automation,
    action: "sent a renewal reminder to",
    target: { label: "Brightside Co-op", href: "#company" },
    category: "messages",
  },
  {
    id: "4",
    at: ago(26),
    actor: priya,
    action: "revoked the API key",
    target: { label: "Zapier export" },
    category: "security",
    tone: "destructive",
    details: { "IP address": "198.51.100.7", "Key ending": "x9Qd" },
  },
  {
    id: "5",
    at: ago(28),
    actor: priya,
    action: "created the API key",
    target: { label: "Warehouse sync" },
    category: "security",
    tone: "success",
    details: { "IP address": "198.51.100.7", Access: "Read only" },
  },
  {
    id: "6",
    at: ago(51),
    actor: maya,
    action: "upgraded the workspace to",
    target: { label: "Business" },
    category: "billing",
    tone: "success",
    changes: [
      { field: "Plan", from: "Team", to: "Business" },
      { field: "Seats", from: "8", to: "12" },
    ],
  },
  {
    id: "7",
    at: ago(53),
    actor: jonas,
    action: "emailed",
    target: { label: "Civic Bank", href: "#company" },
    category: "messages",
  },
  {
    id: "8",
    at: ago(24 * 12),
    actor: jonas,
    action: "removed",
    target: { label: "Sam Ortiz" },
    category: "members",
    tone: "destructive",
    details: { "IP address": "203.0.113.24" },
  },
  {
    id: "9",
    at: ago(24 * 40),
    actor: maya,
    action: "added a phone number for",
    target: { label: "Lumen Health", href: "#company" },
    category: "deals",
    changes: [{ field: "Phone", to: "+1 415 555 0134" }],
  },
]

const subscribe = () => () => {}

export default function ActivityLogPreview() {
  // The sample dates are relative to now, so they can't be part of the server's HTML.
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const events = React.useMemo(() => (mounted ? createEvents() : []), [mounted])
  const [variant, setVariant] = React.useState<"timeline" | "table">("timeline")
  return (
    <div className="flex w-full max-w-4xl flex-col items-start gap-6">
      <ToggleGroup
        aria-label="Variant"
        onValueChange={(value) => value[0] && setVariant(value[0] as "timeline" | "table")}
        value={[variant]}
        variant="outline"
      >
        <ToggleGroupItem value="timeline">Timeline</ToggleGroupItem>
        <ToggleGroupItem value="table">Audit table</ToggleGroupItem>
      </ToggleGroup>
      <ActivityLog
        categories={categories}
        description="Everything that happened in Northwind."
        events={events}
        key={variant}
        title={variant === "table" ? "Audit log" : "Activity"}
        variant={variant}
      />
    </div>
  )
}
