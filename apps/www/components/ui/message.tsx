/*! @license MIT | baseui-cn/message | https://baseui-cn.com */
"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type MessageRole = "user" | "assistant" | "system"

export interface MessageProps extends React.ComponentProps<"div"> {
  /** Who sent the message. User messages align to the end and use a bubble. */
  from?: MessageRole
}

const MessageContext = React.createContext<MessageRole>("assistant")

export function Message({ className, from = "assistant", ...props }: MessageProps) {
  return (
    <MessageContext.Provider value={from}>
      <div
        className={cn(
          "group/message flex w-full min-w-0 items-start gap-3 data-[from=user]:flex-row-reverse",
          className
        )}
        data-from={from}
        data-bcn="message"
        data-slot="message"
        {...props}
      />
    </MessageContext.Provider>
  )
}

export interface MessageAvatarProps extends React.ComponentProps<typeof Avatar> {
  src?: string
  name: string
  /** Text shown when the image is missing. Defaults to the first letters of `name`. */
  fallback?: React.ReactNode
}

export function MessageAvatar({
  src,
  name,
  fallback,
  className,
  size = "sm",
  ...props
}: MessageAvatarProps) {
  const initials =
    fallback ??
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("")
  return (
    <Avatar
      className={cn("mt-0.5", className)}
      data-bcn="message"
      data-slot="message-avatar"
      size={size}
      {...props}
    >
      {src ? <AvatarImage alt={name} src={src} /> : null}
      <AvatarFallback aria-label={name}>{initials}</AvatarFallback>
    </Avatar>
  )
}

export function MessageBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1.5 group-data-[from=user]/message:items-end has-[>[data-tail]]:ps-2.5 group-data-[from=user]/message:has-[>[data-tail]]:ps-0 group-data-[from=user]/message:has-[>[data-tail]]:pe-2.5",
        className
      )}
      data-bcn="message"
      data-slot="message-body"
      {...props}
    />
  )
}

export interface MessageContentProps extends React.ComponentProps<"div"> {
  /**
   * `bubble` draws a filled bubble, `plain` renders flowing text.
   * Defaults to `bubble` for user messages and `plain` for the assistant.
   */
  variant?: "bubble" | "plain"
  /**
   * Draws a tail on a bubble, pointing at the sender's side. Put `"top"` on the first
   * bubble of a group, or `"bottom"` on the last. The tail takes the bubble's background,
   * so it follows the theme and any color you set.
   */
  tail?: "top" | "bottom"
}

export function MessageContent({ className, variant, tail, ...props }: MessageContentProps) {
  const from = React.useContext(MessageContext)
  const resolvedVariant = variant ?? (from === "user" ? "bubble" : "plain")
  const tailSide = from === "user" ? "end" : "start"
  const hasTail = Boolean(tail) && resolvedVariant === "bubble"
  return (
    <div
      className={cn(
        "min-w-0 max-w-full text-sm/6 wrap-break-word text-foreground [&_p+p:not([data-slot])]:mt-3 [&_pre:not([data-slot])]:my-3 [&_pre:not([data-slot])]:overflow-x-auto [&_pre:not([data-slot])]:rounded-lg [&_pre:not([data-slot])]:bg-muted [&_pre:not([data-slot])]:p-3 [&_pre:not([data-slot])]:text-xs/5 [&_:not(pre)>code:not([data-slot])]:rounded-sm [&_:not(pre)>code:not([data-slot])]:bg-muted [&_:not(pre)>code:not([data-slot])]:px-1 [&_:not(pre)>code:not([data-slot])]:py-0.5 [&_:not(pre)>code:not([data-slot])]:text-[0.8125rem] [&_ul:not([data-slot])]:my-2 [&_ul:not([data-slot])]:list-disc [&_ul:not([data-slot])]:ps-5 [&_ol:not([data-slot])]:my-2 [&_ol:not([data-slot])]:list-decimal [&_ol:not([data-slot])]:ps-5 [&_li+li:not([data-slot])]:mt-1 [&_a:not([data-slot])]:font-medium [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:underline-offset-4",
        "data-[variant=bubble]:w-fit data-[variant=bubble]:max-w-[min(100%,--spacing(140))] data-[variant=bubble]:rounded-2xl data-[variant=bubble]:bg-secondary data-[variant=bubble]:px-4 data-[variant=bubble]:py-2.5 data-[variant=bubble]:text-secondary-foreground",
        "group-data-[from=user]/message:data-[variant=bubble]:rounded-se-md group-data-[from=assistant]/message:data-[variant=bubble]:rounded-ss-md",
        "group-data-[from=system]/message:text-muted-foreground",
        hasTail && [
          "relative before:pointer-events-none before:absolute before:h-5 before:w-2.5 before:[background:inherit] rtl:before:-scale-x-100",
          tailSide === "start" ? "before:-start-2.5" : "before:-end-2.5",
          tail === "top" ? "before:top-0" : "before:bottom-0",
          tailSide === "start" &&
            tail === "top" &&
            "rounded-ss-none! before:[mask-image:radial-gradient(100%_100%_at_0_100%,transparent_96%,black_100%)]",
          tailSide === "end" &&
            tail === "top" &&
            "rounded-se-none! before:[mask-image:radial-gradient(100%_100%_at_100%_100%,transparent_96%,black_100%)]",
          tailSide === "start" &&
            tail === "bottom" &&
            "rounded-ss-2xl! rounded-es-none! before:[mask-image:radial-gradient(100%_100%_at_0_0,transparent_96%,black_100%)]",
          tailSide === "end" &&
            tail === "bottom" &&
            "rounded-se-2xl! rounded-ee-none! before:[mask-image:radial-gradient(100%_100%_at_100%_0,transparent_96%,black_100%)]",
        ],
        className
      )}
      data-bcn="message"
      data-slot="message-content"
      data-tail={hasTail ? tail : undefined}
      data-variant={resolvedVariant}
      {...props}
    />
  )
}

export function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-xs/4 text-muted-foreground group-data-[from=user]/message:flex-row-reverse [&_[data-slot=message-name]]:font-medium [&_[data-slot=message-name]]:text-foreground",
        className
      )}
      data-bcn="message"
      data-slot="message-header"
      {...props}
    />
  )
}

export function MessageName({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={className} data-bcn="message" data-slot="message-name" {...props} />
}

export function MessageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "-ms-1.5 flex items-center gap-0.5 group-data-[from=user]/message:-me-1.5 group-data-[from=user]/message:ms-0",
        className
      )}
      data-bcn="message"
      data-slot="message-actions"
      role="toolbar"
      aria-orientation="horizontal"
      {...props}
    />
  )
}

export interface MessageActionProps extends ButtonProps {
  /** Accessible name, also shown as a tooltip. */
  label: string
  /** Hide the tooltip and keep the label as the accessible name only. */
  hideTooltip?: boolean
}

export function MessageAction({
  label,
  hideTooltip = false,
  className,
  size = "icon-sm",
  variant = "ghost",
  ...props
}: MessageActionProps) {
  const button = (
    <Button
      aria-label={label}
      className={cn("text-muted-foreground [@media(hover:hover)]:hover:text-foreground", className)}
      data-bcn="message"
      data-slot="message-action"
      size={size}
      variant={variant}
      {...props}
    />
  )
  if (hideTooltip) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export interface MessageCopyActionProps extends Omit<
  MessageActionProps,
  "label" | "onClick" | "value" | "onCopy"
> {
  /** Text to copy, or a function that returns it when the button is pressed. */
  value: string | (() => string)
  label?: string
  copiedLabel?: string
  onCopy?: (value: string) => void
}

export function MessageCopyAction({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  onCopy,
  children,
  ...props
}: MessageCopyActionProps) {
  const [copied, setCopied] = React.useState(false)
  const timeout = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timeout.current), [])

  return (
    <MessageAction
      data-bcn="message"
      label={copied ? copiedLabel : label}
      onClick={async () => {
        const text = typeof value === "function" ? value() : value
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          return
        }
        onCopy?.(text)
        setCopied(true)
        clearTimeout(timeout.current)
        timeout.current = setTimeout(() => setCopied(false), 2000)
      }}
      {...props}
    >
      {children ?? (copied ? <CheckIcon /> : <CopyIcon />)}
    </MessageAction>
  )
}

/** Animated dots for an assistant turn that has not produced text yet. */
export function MessageLoading({
  className,
  label = "Assistant is typing",
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      aria-label={label}
      className={cn("flex h-6 items-center gap-1", className)}
      data-bcn="message"
      data-slot="message-loading"
      role="status"
      {...props}
    >
      {[0, 1, 2].map((dot) => (
        <span
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 motion-reduce:animate-pulse"
          key={dot}
          style={{ animationDelay: `${dot * 150}ms` }}
        />
      ))}
    </div>
  )
}
