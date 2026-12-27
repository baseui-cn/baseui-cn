/*! @license MIT | baseui-cn/tool | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import {
  CheckCircle2Icon,
  ChevronDownIcon,
  CircleDashedIcon,
  CircleSlashIcon,
  WrenchIcon,
  XCircleIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Lifecycle of a tool call. Matches the AI SDK tool part `state`. */
export type ToolState =
  | "input-streaming"
  | "input-available"
  | "output-available"
  | "output-error"
  | "approval-requested"
  | "approval-responded"
  | "output-denied"

const stateMeta: Record<ToolState, { label: string; icon: React.ReactNode; className: string }> = {
  "input-streaming": {
    label: "Pending",
    icon: <CircleDashedIcon />,
    className: "text-muted-foreground",
  },
  "input-available": {
    label: "Running",
    icon: <Spinner />,
    className: "text-muted-foreground",
  },
  "approval-requested": {
    label: "Needs approval",
    icon: <CircleDashedIcon />,
    className: "text-warning",
  },
  // The state alone does not say which answer was given. See `getStateMeta`.
  "approval-responded": {
    label: "Answered",
    icon: <Spinner />,
    className: "text-muted-foreground",
  },
  "output-available": {
    label: "Completed",
    icon: <CheckCircle2Icon />,
    className: "text-success",
  },
  "output-error": {
    label: "Error",
    icon: <XCircleIcon />,
    className: "text-destructive",
  },
  "output-denied": {
    label: "Denied",
    icon: <CircleSlashIcon />,
    className: "text-muted-foreground",
  },
}

function getStateMeta(state: ToolState, approved: boolean | undefined) {
  if (state !== "approval-responded" || approved === undefined) return stateMeta[state]
  return approved ? { ...stateMeta[state], label: "Approved" } : stateMeta["output-denied"]
}

export function Tool({ className, ...props }: CollapsiblePrimitive.Root.Props) {
  return (
    <CollapsiblePrimitive.Root
      className={cn(
        "w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
        className
      )}
      data-bcn="tool"
      data-slot="tool"
      {...props}
    />
  )
}

export interface ToolHeaderProps extends Omit<CollapsiblePrimitive.Trigger.Props, "name"> {
  /** Tool name, for example `search_docs`. */
  name: React.ReactNode
  state: ToolState
  /**
   * The user's answer, from the AI SDK part's `approval.approved`. Without it,
   * `approval-responded` reads "Answered", because the state covers both answers.
   */
  approved?: boolean
  /** Override the status text for the current state. */
  statusLabel?: string
  icon?: React.ReactNode
}

export function ToolHeader({
  className,
  name,
  state,
  approved,
  statusLabel,
  icon,
  ...props
}: ToolHeaderProps) {
  const meta = getStateMeta(state, approved)
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        "group/tool-trigger flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-start text-sm/5 outline-none transition-colors duration-100 [@media(hover:hover)]:hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      data-bcn="tool"
      data-slot="tool-header"
      data-state={state}
      {...props}
    >
      <span aria-hidden className="text-muted-foreground">
        {icon ?? <WrenchIcon />}
      </span>
      <span className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] font-medium">{name}</span>
      <span className={cn("inline-flex items-center gap-1.5 text-xs/4", meta.className)}>
        {meta.icon}
        {statusLabel ?? meta.label}
      </span>
      <ChevronDownIcon
        aria-hidden
        className="text-muted-foreground transition-transform duration-160 group-data-[panel-open]/tool-trigger:rotate-180 motion-reduce:transition-none"
      />
    </CollapsiblePrimitive.Trigger>
  )
}

export function ToolContent({ className, children, ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        className
      )}
      data-bcn="tool"
      data-slot="tool-content"
      {...props}
    >
      <div className="flex flex-col gap-3 border-t border-border p-3">{children}</div>
    </CollapsiblePrimitive.Panel>
  )
}

export interface ToolApprovalProps extends React.ComponentProps<"div"> {
  /** Shows the buttons for `approval-requested` and renders nothing for other states. */
  state: ToolState
  /** May return a promise. Both buttons are disabled until it settles. */
  onApprove: () => unknown
  onDeny: () => unknown
  approveLabel?: React.ReactNode
  denyLabel?: React.ReactNode
}

/**
 * Asks the user to approve or deny a tool call. Place it between `ToolHeader` and
 * `ToolContent`, so it stays visible while the details are closed. Children replace
 * the question.
 */
export function ToolApproval({
  className,
  children,
  state,
  onApprove,
  onDeny,
  approveLabel = "Approve",
  denyLabel = "Deny",
  ...props
}: ToolApprovalProps) {
  const questionId = React.useId()
  const [pending, setPending] = React.useState(false)
  if (state !== "approval-requested") return null

  const respond = async (event: React.MouseEvent<HTMLElement>, action: () => unknown) => {
    // The buttons go away once answered, so keep keyboard focus on the tool call.
    event.currentTarget
      .closest("[data-slot=tool]")
      ?.querySelector<HTMLElement>("[data-slot=tool-header]")
      ?.focus()
    setPending(true)
    try {
      await action()
    } finally {
      setPending(false)
    }
  }

  return (
    <div
      aria-labelledby={questionId}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-3 py-2.5",
        className
      )}
      data-bcn="tool"
      data-slot="tool-approval"
      role="group"
      {...props}
    >
      <div className="min-w-0 flex-1 basis-48 text-sm/5" id={questionId}>
        {children ?? "Allow this tool to run?"}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          disabled={pending}
          onClick={(event) => void respond(event, onDeny)}
          size="sm"
          variant="outline"
        >
          {denyLabel}
        </Button>
        <Button disabled={pending} onClick={(event) => void respond(event, onApprove)} size="sm">
          {approveLabel}
        </Button>
      </div>
    </div>
  )
}

function formatValue(value: unknown): string {
  if (typeof value === "string") return value
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

export interface ToolSectionProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: React.ReactNode
}

export function ToolSection({ className, title, children, ...props }: ToolSectionProps) {
  return (
    <div
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      data-bcn="tool"
      data-slot="tool-section"
      {...props}
    >
      {title ? (
        <p className="text-xs/4 font-medium tracking-wide text-muted-foreground uppercase">
          {title}
        </p>
      ) : null}
      {children}
    </div>
  )
}

export function ToolCode({ className, children, ...props }: React.ComponentProps<"pre">) {
  return (
    <pre
      className={cn(
        "max-h-64 overflow-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs/5 whitespace-pre-wrap break-all text-foreground",
        className
      )}
      data-bcn="tool"
      data-slot="tool-code"
      tabIndex={0}
      {...props}
    >
      {children}
    </pre>
  )
}

export function ToolInput({
  input,
  title = "Parameters",
  ...props
}: Omit<ToolSectionProps, "children"> & { input: unknown }) {
  return (
    <ToolSection data-bcn="tool" title={title} {...props}>
      <ToolCode>{formatValue(input)}</ToolCode>
    </ToolSection>
  )
}

export function ToolOutput({
  output,
  errorText,
  title,
  children,
  ...props
}: ToolSectionProps & { output?: unknown; errorText?: string }) {
  if (errorText) {
    return (
      <ToolSection data-bcn="tool" title={title ?? "Error"} {...props}>
        <ToolCode className="bg-destructive/10 text-destructive">{errorText}</ToolCode>
      </ToolSection>
    )
  }
  if (output === undefined && !children) return null
  return (
    <ToolSection data-bcn="tool" title={title ?? "Result"} {...props}>
      {children ?? <ToolCode>{formatValue(output)}</ToolCode>}
    </ToolSection>
  )
}
