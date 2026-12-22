/*! @license MIT | baseui-cn/tool | https://baseui-cn.com */
"use client"

import type * as React from "react"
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
  "approval-responded": {
    label: "Approved",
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
  /** Override the status text for the current state. */
  statusLabel?: string
  icon?: React.ReactNode
}

export function ToolHeader({
  className,
  name,
  state,
  statusLabel,
  icon,
  ...props
}: ToolHeaderProps) {
  const meta = stateMeta[state]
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
