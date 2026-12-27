"use client"

import * as React from "react"
import {
  BillingSettings,
  type BillingPlan,
  type BillingSubscription,
} from "@/components/ui/billing-settings"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const plans: BillingPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "For trying it out on your own.",
    prices: { month: 0, year: 0 },
    features: ["1 pipeline", "250 contacts", "Community support"],
  },
  {
    id: "team",
    name: "Team",
    description: "For a sales team that works together.",
    prices: { month: 18, year: 180 },
    unit: "per seat",
    features: ["Unlimited pipelines", "10,000 contacts", "Email sync", "Custom fields"],
  },
  {
    id: "business",
    name: "Business",
    description: "For several teams with more to control.",
    prices: { month: 36, year: 360 },
    unit: "per seat",
    recommended: true,
    features: ["Everything in Team", "Unlimited contacts", "Audit log", "Roles and permissions"],
  },
]

const states: Record<string, Partial<BillingSubscription>> = {
  active: { status: "active" },
  trial: { status: "trialing", trialEndsOn: "2027-01-10" },
  overdue: { status: "past_due" },
  ending: { status: "active", endsOn: "2027-01-14" },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function BillingSettingsPreview() {
  const [state, setState] = React.useState("active")
  const [subscription, setSubscription] = React.useState<BillingSubscription>({
    planId: "team",
    interval: "month",
    status: "active",
    quantity: 8,
    renewsOn: "2027-01-14",
  })
  const show = (next: string) => {
    setState(next)
    setSubscription((current) => ({
      ...current,
      endsOn: undefined,
      trialEndsOn: undefined,
      ...states[next],
    }))
  }
  return (
    <div className="flex w-full max-w-4xl flex-col items-start gap-6">
      <ToggleGroup
        aria-label="Subscription state"
        onValueChange={(value) => value[0] && show(value[0])}
        size="sm"
        value={[state]}
        variant="outline"
      >
        <ToggleGroupItem value="active">Active</ToggleGroupItem>
        <ToggleGroupItem value="trial">Trial</ToggleGroupItem>
        <ToggleGroupItem value="overdue">Overdue</ToggleGroupItem>
        <ToggleGroupItem value="ending">Ending</ToggleGroupItem>
      </ToggleGroup>
      <BillingSettings
        invoices={[
          { id: "INV-1042", date: "2026-12-14", amount: 144, status: "paid", href: "#invoice" },
          { id: "INV-0987", date: "2026-11-14", amount: 144, status: "paid", href: "#invoice" },
          {
            id: "INV-0921",
            date: "2026-10-14",
            amount: 126.5,
            status: "refunded",
            href: "#invoice",
          },
        ]}
        onCancel={async () => {
          await wait(500)
          show("ending")
        }}
        onChangePlan={async ({ planId, interval }) => {
          await wait(700)
          // Shows what a failed change looks like.
          if (planId === "free") throw new Error("Remove 7 people before you switch to Free.")
          setSubscription((current) => ({
            ...current,
            planId,
            interval,
            status: "active",
            endsOn: undefined,
          }))
        }}
        onManagePayment={() => wait(500)}
        onResume={async () => {
          await wait(500)
          show("active")
        }}
        paymentMethod={{ brand: "Visa", last4: "4242", expires: "08/28" }}
        plans={plans}
        previewChange={async ({ planId, interval }) => {
          await wait(600)
          const plan = plans.find((item) => item.id === planId)
          const due = (plan?.prices?.[interval] ?? 0) * 8 - 83.61
          return due > 0
            ? { dueToday: due, note: "Includes $83.61 credit for unused time." }
            : { dueToday: 0, note: "The change starts on your next bill." }
        }}
        subscription={subscription}
        usage={[
          { label: "Seats", used: 8, limit: 8 },
          { label: "Contacts", used: 8420, limit: 10000 },
          { label: "Storage", used: 3.2, limit: 20, unit: "GB" },
        ]}
      />
    </div>
  )
}
