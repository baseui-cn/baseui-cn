"use client"

import * as React from "react"
import { FilePenIcon, RotateCcwIcon, SparklesIcon, TerminalIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Message, MessageBody, MessageContent } from "@/components/ui/message"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ui/tool"
import { Trace, TraceOutput, TraceStep } from "@/components/ui/trace"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"

/**
 * A replayed agent run for the homepage hero: an agent finds, installs and uses
 * baseui-cn components through the MCP server, built from the AI components themselves.
 */

const prompt = "Add a billing page where people can switch plans."

type Step =
  | { kind: "reasoning" }
  | { kind: "tool"; name: string; input: unknown; output: unknown }
  | { kind: "trace"; title: string; icon: React.ReactNode; output?: string }
  | { kind: "answer" }

const steps: Step[] = [
  { kind: "reasoning" },
  {
    kind: "tool",
    name: "search_components",
    input: { query: "plan picker" },
    output: { matches: ["radio-group", "card", "badge"] },
  },
  {
    kind: "tool",
    name: "get_add_command",
    input: { names: ["radio-group", "badge"] },
    output: "npx baseui-cn@latest add radio-group badge",
  },
  {
    kind: "trace",
    title: "Ran npx baseui-cn add radio-group badge",
    icon: <TerminalIcon />,
    output: "✓ components/ui/radio-group.tsx\n✓ components/ui/badge.tsx",
  },
  {
    kind: "trace",
    title: "Edited app/billing/page.tsx",
    icon: <FilePenIcon />,
    output: '+ <RadioGroup defaultValue="pro">…</RadioGroup>',
  },
  { kind: "answer" },
]

const reasoning =
  "A plan switcher is a single choice, so Radio Group fits. Search the registry, install it with the project's package manager, then build the page."

const plans = [
  { value: "starter", name: "Starter", price: "$0", note: "For side projects" },
  { value: "pro", name: "Pro", price: "$24", note: "For growing teams", badge: "Popular" },
  { value: "scale", name: "Scale", price: "$99", note: "SSO and audit logs" },
]

const STEP_MS = 1100

function useRun() {
  // -1: only the prompt. steps.length: finished.
  const [shown, setShown] = React.useState(-1)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const start = React.useCallback(() => {
    clearTimeout(timer.current)
    setShown(-1)
    let index = -1
    const tick = () => {
      index++
      setShown(index)
      if (index < steps.length) timer.current = setTimeout(tick, STEP_MS)
    }
    timer.current = setTimeout(tick, 700)
  }, [])

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) setShown(steps.length)
    else start()
    return () => clearTimeout(timer.current)
  }, [start])

  return { shown, start, done: shown >= steps.length }
}

export function HomeAgentRun({ className }: { className?: string }) {
  const { shown, start, done } = useRun()
  const traceSteps = steps
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => step.kind === "trace")
  const answered = shown >= steps.length - 1

  return (
    <div
      className={cn(
        "grid overflow-hidden rounded-2xl border border-border bg-background text-start shadow-[0_24px_60px_-28px_rgb(0_0_0/0.25)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        className
      )}
    >
      <div className="flex min-w-0 flex-col border-border max-lg:border-b lg:border-e">
        <div className="flex h-11 items-center justify-between gap-2 border-b border-border ps-4 pe-2">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            Agent, using the baseui-cn MCP server
          </p>
          <Button disabled={!done} onClick={start} size="sm" variant="ghost">
            <RotateCcwIcon />
            Replay
          </Button>
        </div>
        <div
          className="flex h-[440px] flex-col gap-4 overflow-y-auto p-4 sm:h-[460px]"
          aria-live="polite"
          aria-busy={!done}
        >
          <Message from="user">
            <MessageBody>
              <MessageContent tail="top">{prompt}</MessageContent>
            </MessageBody>
          </Message>
          {shown >= 0 ? (
            <Message from="assistant">
              <MessageBody className="gap-3">
                <Reasoning defaultOpen={false} duration={2} isStreaming={shown === 0}>
                  <ReasoningTrigger />
                  <ReasoningContent>{reasoning}</ReasoningContent>
                </Reasoning>
                {steps.map((step, index) =>
                  step.kind === "tool" && shown >= index ? (
                    <Tool key={step.name}>
                      <ToolHeader
                        name={step.name}
                        state={shown === index ? "input-available" : "output-available"}
                      />
                      <ToolContent>
                        <ToolInput input={step.input} />
                        {shown > index ? <ToolOutput output={step.output} /> : null}
                      </ToolContent>
                    </Tool>
                  ) : null
                )}
                {shown >= traceSteps[0].index ? (
                  <Trace>
                    {traceSteps.map(({ step, index }) =>
                      step.kind === "trace" && shown >= index ? (
                        <TraceStep
                          icon={step.icon}
                          key={step.title}
                          status={shown === index ? "running" : "done"}
                          title={step.title}
                        >
                          {shown > index && step.output ? (
                            <TraceOutput>{step.output}</TraceOutput>
                          ) : null}
                        </TraceStep>
                      ) : null
                    )}
                  </Trace>
                ) : null}
                {answered ? (
                  <MessageContent>
                    Added a billing page with a plan picker. Radio Group and Badge are now in
                    components/ui, so you can change them like any other file.
                  </MessageContent>
                ) : null}
              </MessageBody>
            </Message>
          ) : null}
        </div>
      </div>

      <div className="flex min-w-0 flex-col bg-muted/40">
        <div className="flex h-11 items-center gap-2 border-b border-border px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
          </span>
          <p className="truncate font-mono text-xs text-muted-foreground">localhost:3000/billing</p>
        </div>
        <div className="flex flex-1 items-center justify-center p-5 sm:p-8">
          {answered ? (
            <BillingPreview />
          ) : (
            <div className="flex w-full max-w-sm flex-col gap-3" aria-hidden="true">
              <div className="h-5 w-32 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
              <div className="h-4 w-48 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
              {[0, 1, 2].map((item) => (
                <div
                  className="h-16 animate-pulse rounded-xl bg-foreground/10 motion-reduce:animate-none"
                  key={item}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function BillingPreview() {
  const [plan, setPlan] = React.useState("pro")
  const current = plans.find((item) => item.value === plan)
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 lp-rise">
      <div>
        <h3 className="text-base font-semibold">Billing</h3>
        <p className="text-sm text-muted-foreground">Pick the plan that fits your team.</p>
      </div>
      <RadioGroup
        aria-label="Plan"
        className="gap-2"
        onValueChange={(value) => setPlan(value as string)}
        value={plan}
      >
        {plans.map((item) => (
          <label
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors has-data-[checked]:border-primary has-data-[checked]:bg-primary/5"
            key={item.value}
          >
            <RadioGroupItem value={item.value} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-2 text-sm font-medium">
                {item.name}
                {item.badge ? (
                  <Badge size="sm" variant="secondary">
                    {item.badge}
                  </Badge>
                ) : null}
              </span>
              <span className="text-xs text-muted-foreground">{item.note}</span>
            </span>
            <span className="text-sm font-semibold tabular-nums">
              {item.price}
              <span className="text-xs font-normal text-muted-foreground">/mo</span>
            </span>
          </label>
        ))}
      </RadioGroup>
      <Button className="w-full">Switch to {current?.name}</Button>
    </div>
  )
}
