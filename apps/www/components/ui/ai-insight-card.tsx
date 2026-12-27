/*! @license MIT | baseui-cn/ai-insight-card | https://baseui-cn.com */
"use client"

/**
 * AI Insight Card: a short AI summary of a record or report, with a source
 * behind every claim and a suggested next step that people approve themselves.
 *
 *   <AiInsightCard
 *     insight={insight}
 *     onGenerate={() => summarize(deal.id)}
 *     onAction={(action) => createTask(action)}
 *   />
 *
 * Ask your model to cite with [1], [2] and so on, in the order of `sources`. A
 * number without a source is left out, so an invented citation never looks real.
 *
 * To stream, pass the text so far as `insight.summary` with `status="streaming"`.
 */

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import {
  ArrowUpRightIcon,
  CheckIcon,
  RefreshCwIcon,
  SparklesIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  XIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTitle } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"

export interface AiInsightSource {
  id: string
  title: string
  /** What it is and when, such as "Call, Dec 18". */
  detail?: string
  /** The passage the claim rests on. */
  excerpt?: string
  href?: string
}

export interface AiInsightAction {
  id: string
  /** What the AI suggests, as a full sentence. */
  suggestion: string
  /** On the button, such as "Create task". */
  label: string
  /** Text people can change before it is used, such as an email draft. */
  draft?: string
  /** Shown once it is done, such as "Task created". */
  doneLabel?: string
}

export interface AiInsight {
  /** Plain text. Blank lines start a paragraph and "- " a list item; [n] cites a source. */
  summary: string
  sources: AiInsightSource[]
  action?: AiInsightAction
  /** Already formatted, such as "5 minutes ago". */
  updated?: string
  /** The record has changed since. Say what, such as "2 new activities". */
  stale?: string
}

export interface AiInsightCardProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: string
  /** Leave out to offer generating the first one. */
  insight?: AiInsight
  status?: "ready" | "streaming"
  /** Said before the first summary. */
  description?: string
  /** Makes a new summary; pass the result back as `insight`. */
  onGenerate?: () => void | Promise<unknown>
  /** Runs only when someone presses the button. `draft` is the text as they left it. */
  onAction?: (action: AiInsightAction, draft?: string) => void | Promise<unknown>
  onDismissAction?: (action: AiInsightAction) => void
  onFeedback?: (feedback: { helpful: boolean }) => void | Promise<unknown>
}

export function AiInsightCard({
  title = "AI summary",
  insight,
  status = "ready",
  description = "Get a short brief and a suggested next step, with a source for every claim.",
  onGenerate,
  onAction,
  onDismissAction,
  onFeedback,
  className,
  ...props
}: AiInsightCardProps) {
  const id = React.useId()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const streaming = status === "streaming"
  const working = busy || streaming

  const generate = async () => {
    if (working) return
    setBusy(true)
    setError(null)
    try {
      await onGenerate?.()
    } catch (cause) {
      setError(messageOf(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      aria-busy={working}
      aria-labelledby={`${id}-title`}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground",
        className
      )}
      data-bcn="ai-insight-card"
      data-slot="ai-insight-card"
      {...props}
    >
      <header className="flex min-h-8 items-center gap-2">
        <SparklesIcon aria-hidden className="size-4 shrink-0 text-primary" />
        <h2 className="me-auto text-sm/5 font-semibold" id={`${id}-title`}>
          {title}
        </h2>
        {insight && onGenerate ? (
          <Button
            aria-label="Write a new summary"
            loading={working}
            onClick={() => void generate()}
            size="icon-sm"
            variant="ghost"
          >
            <RefreshCwIcon aria-hidden />
          </Button>
        ) : null}
      </header>

      {insight?.stale && !working ? (
        <p className="flex flex-wrap items-center gap-x-2 text-sm/5 text-muted-foreground">
          <Badge variant="warning-outline">Out of date</Badge>
          {insight.stale} since this was written.
        </p>
      ) : null}

      {insight?.summary ? (
        // A new summary replaces the old one, which stays readable until then.
        <div className={cn("transition-opacity", busy && !streaming && "opacity-60")}>
          <Summary insight={insight} streaming={streaming} />
        </div>
      ) : working ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm/5 text-muted-foreground">{description}</p>
          {onGenerate ? (
            <Button onClick={() => void generate()} variant="outline">
              <SparklesIcon aria-hidden />
              Summarize
            </Button>
          ) : null}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {working ? "Writing a summary" : insight ? "Summary ready" : ""}
      </p>
      {error ? (
        <p className="text-sm/5 text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {insight?.action && onAction && !working ? (
        <SuggestedAction
          action={insight.action}
          key={insight.action.id}
          onAction={onAction}
          onDismiss={onDismissAction}
        />
      ) : null}

      {insight && !working ? (
        <footer className="flex min-h-8 items-center justify-between gap-2 border-t border-border pt-3">
          <p className="min-w-0 text-xs/4.5 text-muted-foreground">
            AI can be wrong. Check the sources.
            {insight.updated ? ` Updated ${insight.updated}.` : ""}
          </p>
          {onFeedback ? <Feedback key={insight.summary} onFeedback={onFeedback} /> : null}
        </footer>
      ) : null}
    </section>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Summary
 * -----------------------------------------------------------------------------------------------*/

function Summary({ insight, streaming }: { insight: AiInsight; streaming: boolean }) {
  // Hold back a citation that is still arriving, such as "[1".
  const text = streaming ? insight.summary.replace(/\s*\[\d*$/, "") : insight.summary
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
  return (
    <div data-bcn="ai-insight-card" className="flex flex-col gap-3 text-sm/6">
      {blocks.map((block, index) => {
        const lines = block.split("\n")
        if (lines.every((line) => /^[-*•]\s/.test(line.trim()))) {
          return (
            <ul
              className="flex list-disc flex-col gap-1 ps-4.5 marker:text-muted-foreground"
              key={index}
            >
              {lines.map((line, position) => (
                <li key={position}>
                  <Cited sources={insight.sources} text={line.trim().slice(2)} />
                </li>
              ))}
            </ul>
          )
        }
        return (
          <p className="wrap-anywhere whitespace-pre-line" key={index}>
            <Cited sources={insight.sources} text={block} />
          </p>
        )
      })}
    </div>
  )
}

function Cited({ text, sources }: { text: string; sources: AiInsightSource[] }) {
  return text.split(/(\s*\[\d+\])/).map((part, index) => {
    const number = Number(/^\s*\[(\d+)\]$/.exec(part)?.[1])
    if (!number) return part
    const source = sources[number - 1]
    return source ? <Citation key={index} number={number} source={source} /> : null
  })
}

function Citation({ number, source }: { number: number; source: AiInsightSource }) {
  return (
    <Popover data-bcn="ai-insight-card">
      {/* The styled trigger grows to 44px on touch, which would tear the text apart. */}
      <PopoverPrimitive.Trigger
        aria-label={`Source ${number}: ${source.title}`}
        className="relative ms-0.5 inline-flex h-4 min-w-4 cursor-pointer items-center justify-center rounded bg-muted px-1 align-[0.125em] text-[0.6875rem]/4 font-medium text-foreground tabular-nums outline-none before:absolute before:-inset-1 focus-visible:outline-2 focus-visible:outline-ring data-popup-open:bg-primary data-popup-open:text-primary-foreground pointer-coarse:before:-inset-x-2.5 pointer-coarse:before:-inset-y-1.5 [@media(hover:hover)]:hover:bg-primary [@media(hover:hover)]:hover:text-primary-foreground"
      >
        {number}
      </PopoverPrimitive.Trigger>
      <PopoverContent className="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-2 p-3 text-sm/5">
        <div>
          <PopoverTitle className="text-sm/5 font-semibold">{source.title}</PopoverTitle>
          {source.detail ? (
            <p className="text-xs/4.5 text-muted-foreground">{source.detail}</p>
          ) : null}
        </div>
        {source.excerpt ? (
          <blockquote className="border-s-2 border-border ps-2.5 text-muted-foreground">
            {source.excerpt}
          </blockquote>
        ) : null}
        {source.href ? (
          <a
            className="inline-flex w-fit items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:underline"
            href={source.href}
          >
            Open
            <ArrowUpRightIcon aria-hidden className="size-3.5" />
          </a>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Suggested action
 * -----------------------------------------------------------------------------------------------*/

interface SuggestedActionProps {
  action: AiInsightAction
  onAction: NonNullable<AiInsightCardProps["onAction"]>
  onDismiss?: AiInsightCardProps["onDismissAction"]
}

function SuggestedAction({ action, onAction, onDismiss }: SuggestedActionProps) {
  const [state, setState] = React.useState<"open" | "running" | "done" | "dismissed">("open")
  const [draft, setDraft] = React.useState(action.draft)
  const [error, setError] = React.useState<string | null>(null)
  if (state === "dismissed") return null

  const run = async () => {
    if (state === "running") return
    setState("running")
    setError(null)
    try {
      await onAction(action, draft)
      setState("done")
    } catch (cause) {
      setError(messageOf(cause))
      setState("open")
    }
  }

  return (
    <div
      data-bcn="ai-insight-card"
      className="flex flex-col gap-3 rounded-lg bg-muted/60 p-3 text-sm/5"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs/4.5 text-muted-foreground">Suggested next step</p>
          <p className="mt-0.5">{action.suggestion}</p>
        </div>
        {state === "open" && onDismiss ? (
          <Button
            aria-label="Dismiss suggestion"
            className="-me-1 -mt-1"
            onClick={() => {
              setState("dismissed")
              onDismiss(action)
            }}
            size="icon-xs"
            variant="ghost"
          >
            <XIcon aria-hidden />
          </Button>
        ) : null}
      </div>
      {draft !== undefined && state !== "done" ? (
        <Textarea
          aria-label="Draft"
          className="bg-background"
          onChange={(event) => setDraft(event.target.value)}
          readOnly={state === "running"}
          rows={5}
          value={draft}
        />
      ) : null}
      {error ? (
        <p className="text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div aria-live="polite">
        {state === "done" ? (
          <p className="flex items-center gap-1.5 font-medium">
            <CheckIcon aria-hidden className="size-4 text-success" />
            {action.doneLabel ?? "Done"}
          </p>
        ) : (
          <Button
            disabled={draft !== undefined && !draft.trim()}
            loading={state === "running"}
            onClick={() => void run()}
            size="sm"
          >
            {action.label}
          </Button>
        )}
      </div>
    </div>
  )
}

function Feedback({ onFeedback }: { onFeedback: NonNullable<AiInsightCardProps["onFeedback"]> }) {
  const [given, setGiven] = React.useState<boolean | null>(null)
  const give = async (helpful: boolean) => {
    setGiven(helpful)
    try {
      await onFeedback({ helpful })
    } catch {
      setGiven(null)
    }
  }
  return (
    <div
      data-bcn="ai-insight-card"
      aria-label="Was this helpful?"
      className="flex shrink-0 gap-1"
      role="group"
    >
      {[true, false].map((helpful) => (
        <Button
          aria-label={helpful ? "Helpful" : "Not helpful"}
          aria-pressed={given === helpful}
          className="text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
          key={String(helpful)}
          onClick={() => void give(helpful)}
          size="icon-xs"
          variant="ghost"
        >
          {helpful ? <ThumbsUpIcon aria-hidden /> : <ThumbsDownIcon aria-hidden />}
        </Button>
      ))}
    </div>
  )
}

function messageOf(cause: unknown) {
  return cause instanceof Error && cause.message
    ? cause.message
    : "Something went wrong. Try again."
}
