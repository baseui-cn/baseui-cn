/*! @license MIT | baseui-cn/trace | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleDashedIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"

/** `done` is the default. `running` shows a spinner, or pulses a custom icon. */
export type TraceStatus = "done" | "running" | "error" | "pending"

/**
 * A vertical list of the steps an agent took: thinking, commands, edits,
 * searches and errors. Each step is one line, and a step with children
 * expands to show its details.
 */
export function Trace({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      className={cn("flex w-full min-w-0 flex-col gap-1 text-sm/6", className)}
      data-bcn="trace"
      data-slot="trace"
      {...props}
    />
  )
}

const statusIcon: Record<TraceStatus, React.ReactNode> = {
  done: <CheckCircle2Icon />,
  running: <Spinner aria-hidden role={undefined} />,
  error: <CircleAlertIcon />,
  pending: <CircleDashedIcon />,
}

const statusText: Record<TraceStatus, string> = {
  done: "Done",
  running: "In progress",
  error: "Failed",
  pending: "Not started",
}

export interface TraceStepProps extends Omit<React.ComponentProps<"li">, "title" | "onToggle"> {
  /** One line naming what happened, for example "Ran pnpm --version". */
  title: React.ReactNode
  /** Secondary text after the title, such as a duration or a count. */
  description?: React.ReactNode
  status?: TraceStatus
  /** Replaces the status icon, for example a globe for a web search. */
  icon?: React.ReactNode
  /** Open the details on first render. Running steps open by default. */
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function TraceStep({
  className,
  title,
  description,
  status = "done",
  icon,
  defaultOpen,
  open: openProp,
  onOpenChange,
  children,
  ...props
}: TraceStepProps) {
  const hasDetails = React.Children.toArray(children).some(Boolean)
  const [userOpen, setUserOpen] = React.useState<boolean | undefined>(defaultOpen)
  // Follow the running state until the reader toggles the step themselves.
  const open = openProp ?? userOpen ?? status === "running"

  const line = (
    <>
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center [&_svg]:size-4",
          status === "error" ? "text-destructive" : "text-muted-foreground",
          // Pulse the icon, not the title: fading text drops below 4.5:1 contrast.
          status === "running" && icon && "animate-pulse motion-reduce:animate-none"
        )}
        data-bcn="trace"
        data-slot="trace-icon"
      >
        {icon ?? statusIcon[status]}
      </span>
      <span
        className={cn(
          "min-w-0 truncate",
          status === "error" ? "text-destructive" : "text-muted-foreground",
          status === "running" && "text-foreground"
        )}
        data-bcn="trace"
        data-slot="trace-title"
      >
        {title}
      </span>
      {description ? (
        <span
          className="shrink-0 text-xs/4 text-muted-foreground"
          data-bcn="trace"
          data-slot="trace-description"
        >
          {description}
        </span>
      ) : null}
      <span className="sr-only">, {statusText[status]}</span>
    </>
  )

  if (!hasDetails) {
    return (
      <li
        className={cn("flex min-h-8 min-w-0 items-center gap-2.5", className)}
        data-bcn="trace"
        data-slot="trace-step"
        data-status={status}
        {...props}
      >
        {line}
      </li>
    )
  }

  return (
    <li
      className={cn("min-w-0", className)}
      data-bcn="trace"
      data-slot="trace-step"
      data-status={status}
      {...props}
    >
      <CollapsiblePrimitive.Root
        onOpenChange={(next) => {
          setUserOpen(next)
          onOpenChange?.(next)
        }}
        open={open}
      >
        <CollapsiblePrimitive.Trigger
          className="group/trace-trigger flex min-h-8 w-full max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11 [@media(hover:hover)]:hover:[&_[data-slot=trace-title]]:text-foreground"
          data-bcn="trace"
          data-slot="trace-trigger"
        >
          {line}
          <ChevronRightIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-160 group-data-[panel-open]/trace-trigger:rotate-90 motion-reduce:transition-none"
          />
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Panel
          className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
          data-bcn="trace"
          data-slot="trace-content"
        >
          <div className="ms-2.5 mt-1 mb-2 flex min-w-0 flex-col gap-2 border-s border-border ps-5 text-sm/6 text-muted-foreground">
            {children}
          </div>
        </CollapsiblePrimitive.Panel>
      </CollapsiblePrimitive.Root>
    </li>
  )
}

/** Command output, logs or a snippet inside a step. */
export function TraceOutput({ className, ...props }: React.ComponentProps<"pre">) {
  return (
    <pre
      className={cn(
        "max-h-60 overflow-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs/5 whitespace-pre-wrap text-foreground",
        className
      )}
      data-bcn="trace"
      data-slot="trace-output"
      tabIndex={0}
      {...props}
    />
  )
}

export interface TraceSourceProps extends React.ComponentProps<"a"> {
  /** Hostname or publisher shown after the title. */
  site?: React.ReactNode
  icon?: React.ReactNode
}

/** A link to a page the agent read. Opens in a new tab. */
export function TraceSource({ className, children, site, icon, ...props }: TraceSourceProps) {
  return (
    <a
      className={cn(
        "group/trace-source inline-flex max-w-full min-w-0 items-center gap-2 rounded-md text-muted-foreground no-underline outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(hover:hover)]:hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      data-bcn="trace"
      data-slot="trace-source"
      rel="noreferrer"
      target="_blank"
      {...props}
    >
      {icon ? <span aria-hidden>{icon}</span> : null}
      <span className="min-w-0 truncate">{children}</span>
      {site ? <span className="shrink-0 text-xs/4">{site}</span> : null}
      <ArrowUpRightIcon aria-hidden className="opacity-60 group-hover/trace-source:opacity-100" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}
