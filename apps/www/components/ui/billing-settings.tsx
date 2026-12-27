/*! @license MIT | baseui-cn/billing-settings | https://baseui-cn.com */
"use client"

/**
 * Billing Settings: the current plan and what happens to it next, usage against
 * its limits, a plan picker with a confirmation step, the card on file and invoices.
 *
 *   <BillingSettings
 *     plans={plans}
 *     subscription={subscription}
 *     invoices={invoices}
 *     onChangePlan={({ planId, interval }) => changePlan(planId, interval)}
 *     onManagePayment={openPortal}
 *   />
 *
 * With Stripe, `onChangePlan` starts Checkout for a new customer and updates the
 * subscription for an existing one, `onManagePayment` opens the customer portal,
 * and `previewChange` reads the amount due from an upcoming invoice. Prices here
 * are only for display: look up the price again on the server.
 */

import * as React from "react"
import { CheckIcon, CreditCardIcon, DownloadIcon, InfoIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export type BillingInterval = "month" | "year"

export interface BillingPlan {
  id: string
  name: string
  description?: string
  /** What you charge per `interval`, in whole currency units. 0 is free, null means "Contact us". */
  prices: Record<BillingInterval, number> | null
  /** Shown after the price, such as "per seat". */
  unit?: string
  features: string[]
  recommended?: boolean
  /** Where "Contact us" goes, for plans without a price. */
  contactHref?: string
}

export interface BillingSubscription {
  planId: string
  interval: BillingInterval
  status: "active" | "trialing" | "past_due" | "unpaid" | "canceled"
  /** Number of units paid for. Multiplies the price. Defaults to 1. */
  quantity?: number
  /** Next charge, as `YYYY-MM-DD`. */
  renewsOn?: string
  trialEndsOn?: string
  /** Set when the plan is canceled but still paid for until this day. */
  endsOn?: string
}

export interface BillingUsage {
  label: string
  used: number
  /** null means unlimited. */
  limit: number | null
  /** Such as "GB". */
  unit?: string
}

export interface BillingInvoice {
  id: string
  /** `YYYY-MM-DD`. */
  date: string
  amount: number
  status: "paid" | "open" | "failed" | "refunded"
  /** The PDF. */
  href?: string
}

export interface PlanChange {
  planId: string
  interval: BillingInterval
}

export interface PlanChangePreview {
  /** Charged now. 0 when the change waits for the next bill. */
  dueToday: number
  /** Such as "Includes $42.10 credit for unused time on Team." */
  note?: string
}

export interface BillingSettingsProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Cheapest first. */
  plans: BillingPlan[]
  subscription: BillingSubscription
  usage?: BillingUsage[]
  paymentMethod?: { brand: string; last4: string; expires: string }
  invoices?: BillingInvoice[]
  /** Runs after the change is confirmed. If the promise rejects, the dialog stays open with the error. */
  onChangePlan: (change: PlanChange) => void | Promise<unknown>
  /** Fills in what the change costs today, before it is confirmed. */
  previewChange?: (change: PlanChange) => Promise<PlanChangePreview>
  onManagePayment?: () => void | Promise<unknown>
  /** Cancels at the end of the paid period. */
  onCancel?: () => void | Promise<unknown>
  /** Undoes a cancellation that hasn't taken effect yet. */
  onResume?: () => void | Promise<unknown>
  /** Turn off for people who may look but not change anything. */
  canManage?: boolean
  /** ISO 4217 code. Defaults to USD. */
  currency?: string
  locale?: string
}

export function BillingSettings({
  plans,
  subscription,
  usage = [],
  paymentMethod,
  invoices,
  onChangePlan,
  previewChange,
  onManagePayment,
  onCancel,
  onResume,
  canManage = true,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: BillingSettingsProps) {
  const id = React.useId()
  const [interval, setInterval] = React.useState(subscription.interval)
  const [change, setChange] = React.useState<PlanChange | null>(null)
  const [canceling, setCanceling] = React.useState(false)
  const [busy, setBusy] = React.useState<"payment" | "resume" | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const money = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      ...(Number.isInteger(amount) ? { maximumFractionDigits: 0 } : {}),
    }).format(amount)
  const date = (day: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(
      new Date(`${day}T00:00:00Z`)
    )

  const plan = plans.find((item) => item.id === subscription.planId)
  const quantity = subscription.quantity ?? 1
  const saving = Math.max(
    0,
    ...plans.map(({ prices }) =>
      prices && prices.month > 0 ? 1 - prices.year / (prices.month * 12) : 0
    )
  )
  const endsOn = subscription.status === "canceled" ? undefined : subscription.endsOn
  const paid = Boolean(plan?.prices?.[subscription.interval])

  const run = async (kind: "payment" | "resume", task?: () => void | Promise<unknown>) => {
    setBusy(kind)
    setError(null)
    try {
      await task?.()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div
      className={cn("@container flex w-full min-w-0 flex-col gap-8", className)}
      data-bcn="billing-settings"
      data-slot="billing-settings"
      {...props}
    >
      {subscription.status === "past_due" || subscription.status === "unpaid" ? (
        <div
          className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-destructive/40 bg-destructive/8 p-4"
          role="alert"
        >
          <TriangleAlertIcon aria-hidden className="size-5 shrink-0 text-destructive" />
          <div className="min-w-0 flex-1 basis-60">
            <p className="text-sm/5 font-medium">Your last payment didn’t go through</p>
            <p className="text-sm/5 text-muted-foreground">
              {subscription.status === "past_due"
                ? `Update your card to keep ${plan?.name ?? "your plan"}.`
                : `Update your card to get ${plan?.name ?? "your plan"} back.`}
            </p>
          </div>
          {canManage && onManagePayment ? (
            <Button
              loading={busy === "payment"}
              onClick={() => void run("payment", onManagePayment)}
              size="sm"
            >
              Update card
            </Button>
          ) : null}
        </div>
      ) : null}
      {!canManage ? (
        <p className="flex items-start gap-2 rounded-lg bg-muted px-3 py-2 text-sm/5 text-muted-foreground">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          Only owners and admins can change billing.
        </p>
      ) : null}
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <section
        aria-labelledby={`${id}-current`}
        className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 p-4 @2xl:p-5">
          <div className="min-w-0">
            <p className="text-sm/5 text-muted-foreground">Current plan</p>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl/7 font-semibold" id={`${id}-current`}>
                {plan?.name ?? "No plan"}
              </h2>
              <StatusBadge ending={Boolean(endsOn)} paid={paid} status={subscription.status} />
            </div>
            <p className="mt-1 text-sm/5 text-muted-foreground">
              {summarize({ subscription, plan, quantity, money, date })}
            </p>
          </div>
          {canManage && paid ? (
            endsOn ? (
              onResume ? (
                <Button
                  loading={busy === "resume"}
                  onClick={() => void run("resume", onResume)}
                  variant="outline"
                >
                  Keep plan
                </Button>
              ) : null
            ) : onCancel && subscription.status !== "canceled" ? (
              <Button onClick={() => setCanceling(true)} variant="outline">
                Cancel plan
              </Button>
            ) : null
          ) : null}
        </div>
        {usage.length ? (
          <ul
            aria-label="Usage"
            className="grid gap-x-8 gap-y-4 border-t border-border p-4 @2xl:grid-cols-3 @2xl:p-5"
          >
            {usage.map((item) => (
              <UsageMeter item={item} key={item.label} locale={locale} />
            ))}
          </ul>
        ) : null}
      </section>

      <section aria-labelledby={`${id}-plans`} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base/6 font-semibold" id={`${id}-plans`}>
            Plans
          </h2>
          <div className="flex items-center gap-3">
            {saving >= 0.01 ? (
              <span className="text-sm/5 text-muted-foreground">
                Save up to {Math.round(saving * 100)}% yearly
              </span>
            ) : null}
            <ToggleGroup
              aria-label="Billing period"
              onValueChange={(value) => value[0] && setInterval(value[0] as BillingInterval)}
              size="sm"
              value={[interval]}
              variant="outline"
            >
              <ToggleGroupItem value="month">Monthly</ToggleGroupItem>
              <ToggleGroupItem value="year">Yearly</ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
        <ul className="grid gap-4 @2xl:auto-cols-fr @2xl:grid-flow-col @2xl:grid-rows-[auto_auto_1fr_auto]">
          {plans.map((item) => (
            <PlanCard
              canManage={canManage}
              interval={interval}
              isCurrent={
                item.id === plan?.id &&
                subscription.status !== "canceled" &&
                (!item.prices || item.prices.year === 0 || interval === subscription.interval)
              }
              isCurrentPlan={item.id === plan?.id && subscription.status !== "canceled"}
              isUpgrade={plans.indexOf(item) > (plan ? plans.indexOf(plan) : -1)}
              key={item.id}
              money={money}
              onSelect={() => setChange({ planId: item.id, interval })}
              plan={item}
            />
          ))}
        </ul>
      </section>

      {paymentMethod || onManagePayment ? (
        <section
          aria-labelledby={`${id}-payment`}
          className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 text-card-foreground @2xl:p-5"
        >
          <CreditCardIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 basis-40">
            <h2 className="text-sm/5 font-semibold" id={`${id}-payment`}>
              Payment method
            </h2>
            <p className="text-sm/5 text-muted-foreground">
              {paymentMethod
                ? `${paymentMethod.brand} ending in ${paymentMethod.last4}, expires ${paymentMethod.expires}`
                : "No card on file"}
            </p>
          </div>
          {canManage && onManagePayment ? (
            <Button
              disabled={busy === "payment"}
              onClick={() => void run("payment", onManagePayment)}
              variant="outline"
            >
              {paymentMethod ? "Update card" : "Add card"}
            </Button>
          ) : null}
        </section>
      ) : null}

      {invoices ? (
        <section aria-labelledby={`${id}-invoices`} className="flex flex-col gap-3">
          <h2 className="text-base/6 font-semibold" id={`${id}-invoices`}>
            Invoices
          </h2>
          {invoices.length ? (
            <InvoiceTable date={date} invoices={invoices} money={money} />
          ) : (
            <p className="rounded-xl border border-dashed border-border px-6 py-8 text-center text-sm/5 text-muted-foreground">
              Your first invoice will show up here.
            </p>
          )}
        </section>
      ) : null}

      <ChangePlanDialog
        change={change}
        current={subscription}
        currentPlan={plan}
        money={money}
        onClose={() => setChange(null)}
        onConfirm={onChangePlan}
        plans={plans}
        previewChange={previewChange}
        quantity={quantity}
      />
      <ConfirmDialog
        confirmLabel="Cancel plan"
        description={`You keep ${plan?.name ?? "your plan"} until ${
          subscription.status === "trialing" && subscription.trialEndsOn
            ? date(subscription.trialEndsOn)
            : subscription.renewsOn
              ? date(subscription.renewsOn)
              : "the end of the period you paid for"
        }, and won’t be charged again.`}
        destructive
        dismissLabel="Keep plan"
        onClose={() => setCanceling(false)}
        onConfirm={async () => onCancel?.()}
        open={canceling}
        title={`Cancel ${plan?.name ?? "your plan"}?`}
      />
    </div>
  )
}

interface SummaryInput {
  subscription: BillingSubscription
  plan?: BillingPlan
  quantity: number
  money: (amount: number) => string
  date: (day: string) => string
}

/** One line on what you pay and what happens next. */
function summarize({ subscription, plan, quantity, money, date }: SummaryInput) {
  const { status, interval, renewsOn, trialEndsOn, endsOn } = subscription
  if (status === "canceled") return "This plan has ended. Choose a plan to start again."
  const price = plan?.prices?.[interval]
  if (!price) return plan?.prices ? "Free, with no card needed." : "Billed by agreement."
  const total = `${money(price * quantity)} per ${interval}`
  const units =
    quantity > 1 ? ` for ${quantity} ${plan?.unit?.replace(/^per /, "") ?? "unit"}s` : ""
  if (endsOn) return `Ends on ${date(endsOn)}. You won’t be charged again.`
  if (status === "trialing" && trialEndsOn) {
    return `Free until ${date(trialEndsOn)}, then ${total}${units}.`
  }
  return `${total}${units}${renewsOn && status === "active" ? `. Renews on ${date(renewsOn)}` : ""}.`
}

function StatusBadge({
  status,
  ending,
  paid,
}: {
  status: BillingSubscription["status"]
  ending: boolean
  paid: boolean
}) {
  if (status === "past_due" || status === "unpaid") {
    return (
      <Badge
        data-bcn="billing-settings"
        className="border-destructive bg-destructive/10 text-destructive"
        variant="outline"
      >
        {status === "past_due" ? "Payment overdue" : "Unpaid"}
      </Badge>
    )
  }
  if (status === "canceled")
    return (
      <Badge data-bcn="billing-settings" variant="secondary">
        Ended
      </Badge>
    )
  if (ending)
    return (
      <Badge data-bcn="billing-settings" variant="warning-outline">
        Canceled
      </Badge>
    )
  if (status === "trialing")
    return (
      <Badge data-bcn="billing-settings" variant="info-outline">
        Trial
      </Badge>
    )
  return paid ? <Badge variant="success-outline">Active</Badge> : null
}

function UsageMeter({ item, locale }: { item: BillingUsage; locale: string }) {
  const { label, used, limit, unit } = item
  const number = (value: number) => new Intl.NumberFormat(locale).format(value)
  const suffix = unit ? ` ${unit}` : ""
  const share = limit ? used / limit : limit === 0 ? 1 : 0
  if (limit === null) {
    return (
      <li data-bcn="billing-settings" className="flex flex-col gap-1">
        <span className="text-sm/5 font-medium">{label}</span>
        <span className="text-sm/5 text-muted-foreground">
          {number(used)}
          {suffix}, no limit
        </span>
      </li>
    )
  }
  const text = `${number(used)} of ${number(limit)}${suffix}`
  return (
    <li data-bcn="billing-settings">
      <Progress
        className={cn(
          "gap-y-1.5",
          share >= 1
            ? "[&_[data-slot=progress-indicator]]:bg-destructive [&_[data-slot=progress-track]]:bg-destructive/20"
            : share >= 0.8 &&
                "[&_[data-slot=progress-indicator]]:bg-warning [&_[data-slot=progress-track]]:bg-warning/20"
        )}
        getAriaValueText={() => text}
        max={Math.max(limit, 1)}
        value={Math.min(used, Math.max(limit, 1))}
      >
        <ProgressLabel>{label}</ProgressLabel>
        <span aria-hidden className="ms-auto text-sm/5 text-muted-foreground tabular-nums">
          {text}
        </span>
      </Progress>
      {share >= 0.8 ? (
        <p
          className={cn(
            "mt-1.5 text-xs/4 font-medium",
            share >= 1 ? "text-destructive" : "text-warning"
          )}
        >
          {share >= 1 ? "Limit reached" : "Almost at your limit"}
        </p>
      ) : null}
    </li>
  )
}

interface PlanCardProps {
  plan: BillingPlan
  interval: BillingInterval
  /** This plan at the billing period on screen. */
  isCurrent: boolean
  isCurrentPlan: boolean
  isUpgrade: boolean
  canManage: boolean
  money: (amount: number) => string
  onSelect: () => void
}

function PlanCard({
  plan,
  interval,
  isCurrent,
  isCurrentPlan,
  isUpgrade,
  canManage,
  money,
  onSelect,
}: PlanCardProps) {
  const id = React.useId()
  const price = plan.prices?.[interval]
  const monthly = price !== undefined && interval === "year" ? price / 12 : price
  return (
    <li
      data-bcn="billing-settings"
      aria-labelledby={id}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground @2xl:row-span-4 @2xl:grid @2xl:grid-rows-subgrid @2xl:p-5",
        isCurrentPlan ? "border-primary" : "border-border"
      )}
    >
      <div className="flex flex-col gap-1">
        <div className="flex min-h-5.5 items-center justify-between gap-2">
          <h3 className="text-base/6 font-semibold" id={id}>
            {plan.name}
          </h3>
          {plan.recommended && !isCurrentPlan ? (
            <Badge variant="secondary">Recommended</Badge>
          ) : null}
        </div>
        {plan.description ? (
          <p className="text-sm/5 text-muted-foreground">{plan.description}</p>
        ) : null}
      </div>
      <div>
        {monthly === undefined ? (
          <p className="text-2xl/8 font-semibold tracking-tight">Custom</p>
        ) : (
          <p>
            <span className="text-2xl/8 font-semibold tracking-tight">
              {money(Math.round(monthly * 100) / 100)}
            </span>{" "}
            <span className="text-sm/5 text-muted-foreground">
              {monthly > 0 ? `${plan.unit ? `${plan.unit} ` : ""}per month` : "forever"}
            </span>
          </p>
        )}
        {price && interval === "year" ? (
          <p className="text-sm/5 text-muted-foreground">{money(price)} billed yearly</p>
        ) : null}
      </div>
      <ul className="flex flex-1 flex-col gap-2 text-sm/5">
        {plan.features.map((feature) => (
          <li className="flex gap-2" key={feature}>
            <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {feature}
          </li>
        ))}
      </ul>
      {isCurrent ? (
        <p className="flex h-9 items-center justify-center text-sm/5 font-medium text-muted-foreground">
          Your current plan
        </p>
      ) : !canManage ? null : plan.prices ? (
        <Button
          className="w-full"
          onClick={onSelect}
          variant={isUpgrade && plan.recommended ? "default" : "outline"}
        >
          {isCurrentPlan
            ? `Switch to ${interval === "year" ? "yearly" : "monthly"}`
            : `${isUpgrade ? "Upgrade" : "Switch"} to ${plan.name}`}
        </Button>
      ) : plan.contactHref ? (
        <a
          className={buttonVariants({ variant: "outline", className: "w-full" })}
          href={plan.contactHref}
        >
          Contact us
        </a>
      ) : null}
    </li>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Dialogs
 * -----------------------------------------------------------------------------------------------*/

interface ChangePlanDialogProps {
  change: PlanChange | null
  current: BillingSubscription
  currentPlan?: BillingPlan
  plans: BillingPlan[]
  quantity: number
  money: (amount: number) => string
  previewChange?: (change: PlanChange) => Promise<PlanChangePreview>
  onConfirm: (change: PlanChange) => void | Promise<unknown>
  onClose: () => void
}

function ChangePlanDialog({
  change,
  current,
  currentPlan,
  plans,
  quantity,
  money,
  previewChange,
  onConfirm,
  onClose,
}: ChangePlanDialogProps) {
  // Keeps the text in place while the dialog animates out.
  const [shown, setShown] = React.useState(change)
  if (change && change !== shown) setShown(change)
  const plan = plans.find((item) => item.id === shown?.planId)
  const price = shown ? (plan?.prices?.[shown.interval] ?? 0) : 0
  const samePlan = plan?.id === currentPlan?.id && current.status !== "canceled"

  return (
    <ConfirmDialog
      data-bcn="billing-settings"
      confirmLabel={samePlan ? "Switch billing" : `Switch to ${plan?.name}`}
      description={
        samePlan
          ? `You’ll be billed every ${shown?.interval} from now on.`
          : currentPlan && current.status !== "canceled"
            ? `You’re on ${currentPlan.name} now.`
            : undefined
      }
      onClose={onClose}
      onConfirm={async () => shown && onConfirm(shown)}
      open={change !== null}
      title={
        samePlan
          ? `Switch to ${shown?.interval === "year" ? "yearly" : "monthly"} billing?`
          : `Switch to ${plan?.name}?`
      }
    >
      <dl className="divide-y divide-border rounded-lg border border-border text-sm/5">
        <div className="flex justify-between gap-4 px-3 py-2.5">
          <dt className="text-muted-foreground">
            {plan?.name}
            {quantity > 1 && price ? `, ${quantity} × ${money(price)}` : ""}
          </dt>
          <dd className="font-medium tabular-nums">
            {price ? `${money(price * quantity)} per ${shown?.interval}` : "Free"}
          </dd>
        </div>
        {previewChange && shown ? (
          <DueToday
            change={shown}
            key={`${shown.planId}-${shown.interval}`}
            money={money}
            previewChange={previewChange}
          />
        ) : null}
      </dl>
    </ConfirmDialog>
  )
}

function DueToday({
  change,
  money,
  previewChange,
}: {
  change: PlanChange
  money: (amount: number) => string
  previewChange: (change: PlanChange) => Promise<PlanChangePreview>
}) {
  const [preview, setPreview] = React.useState<PlanChangePreview | "failed" | null>(null)
  // A new function on every render must not ask for the price again.
  const latest = React.useRef(previewChange)
  React.useEffect(() => {
    latest.current = previewChange
  })
  React.useEffect(() => {
    let ignore = false
    latest.current(change).then(
      (result) => !ignore && setPreview(result),
      () => !ignore && setPreview("failed")
    )
    return () => {
      ignore = true
    }
  }, [change])

  return (
    <div
      data-bcn="billing-settings"
      aria-live="polite"
      className="flex justify-between gap-4 px-3 py-2.5"
    >
      <dt className="text-muted-foreground">
        Due today
        {preview && preview !== "failed" && preview.note ? (
          <span className="block text-xs/4">{preview.note}</span>
        ) : null}
      </dt>
      <dd className="shrink-0 font-medium tabular-nums">
        {preview === null ? (
          <>
            <Skeleton className="h-5 w-16" />
            <span className="sr-only">Working out what’s due</span>
          </>
        ) : preview === "failed" ? (
          <span className="font-normal text-muted-foreground">Shown on your invoice</span>
        ) : (
          money(preview.dueToday)
        )}
      </dd>
    </div>
  )
}

interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: string
  confirmLabel: string
  dismissLabel?: string
  destructive?: boolean
  children?: React.ReactNode
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  dismissLabel = "Go back",
  destructive = false,
  children,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const close = () => {
    setError(null)
    onClose()
  }
  const confirm = async () => {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      close()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(false)
    }
  }
  return (
    <AlertDialog
      data-bcn="billing-settings"
      onOpenChange={(next) => !next && !busy && close()}
      open={open}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        {children}
        {error ? (
          <p className="text-sm/5 text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>{dismissLabel}</AlertDialogCancel>
          <Button
            loading={busy}
            onClick={() => void confirm()}
            variant={destructive ? "destructive" : "default"}
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}

/* -------------------------------------------------------------------------------------------------
 * Invoices
 * -----------------------------------------------------------------------------------------------*/

const invoiceStatus = {
  paid: { label: "Paid", variant: "success-outline" },
  open: { label: "Due", variant: "warning-outline" },
  failed: { label: "Failed", variant: "outline" },
  refunded: { label: "Refunded", variant: "secondary" },
} as const

interface InvoiceTableProps {
  invoices: BillingInvoice[]
  money: (amount: number) => string
  date: (day: string) => string
}

function InvoiceTable({ invoices, money, date }: InvoiceTableProps) {
  const headClass =
    "h-10 px-3 text-xs/4 font-medium text-muted-foreground first:ps-4 @2xl:first:ps-5"
  const cellClass = "px-3 py-2 first:ps-4 @2xl:first:ps-5"
  return (
    <div
      data-bcn="billing-settings"
      className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
    >
      <table className="w-full text-sm/5">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className={cn(headClass, "text-start")} scope="col">
              Date
            </th>
            <th className={cn(headClass, "hidden text-start @xl:table-cell")} scope="col">
              Number
            </th>
            <th className={cn(headClass, "text-start")} scope="col">
              Status
            </th>
            <th className={cn(headClass, "text-end")} scope="col">
              Amount
            </th>
            <th className="w-14" scope="col">
              <span className="sr-only">PDF</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {invoices.map((invoice) => (
            <tr className="h-13" key={invoice.id}>
              <td className={cn(cellClass, "whitespace-nowrap")}>{date(invoice.date)}</td>
              <td className={cn(cellClass, "hidden text-muted-foreground @xl:table-cell")}>
                {invoice.id}
              </td>
              <td className={cellClass}>
                <Badge
                  className={cn(
                    invoice.status === "failed" &&
                      "border-destructive bg-destructive/10 text-destructive"
                  )}
                  variant={invoiceStatus[invoice.status].variant}
                >
                  {invoiceStatus[invoice.status].label}
                </Badge>
              </td>
              <td className={cn(cellClass, "text-end tabular-nums")}>{money(invoice.amount)}</td>
              <td className="pe-3 text-end">
                {invoice.href ? (
                  <a
                    aria-label={`Download invoice ${invoice.id}`}
                    className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
                    download
                    href={invoice.href}
                  >
                    <DownloadIcon />
                  </a>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
