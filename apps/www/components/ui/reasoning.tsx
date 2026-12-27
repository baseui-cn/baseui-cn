/*! @license MIT | baseui-cn/reasoning | https://baseui-cn.com */
"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { BrainIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ReasoningContextValue {
  isStreaming: boolean
  duration: number | undefined
}

const ReasoningContext = React.createContext<ReasoningContextValue>({
  isStreaming: false,
  duration: undefined,
})

export function useReasoning(): ReasoningContextValue {
  return React.useContext(ReasoningContext)
}

export interface ReasoningProps extends Omit<CollapsiblePrimitive.Root.Props, "onOpenChange"> {
  /** True while the model is still producing reasoning. */
  isStreaming?: boolean
  /** Thinking time in seconds. Measured automatically from `isStreaming` when omitted. */
  duration?: number
  /** Open while streaming and close once the answer starts. Defaults to true. */
  autoToggle?: boolean
  /** Delay in milliseconds before closing after streaming ends. */
  closeDelay?: number
  onOpenChange?: (open: boolean) => void
}

export function Reasoning({
  className,
  isStreaming = false,
  duration: durationProp,
  autoToggle = true,
  closeDelay = 800,
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...props
}: ReasoningProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? isStreaming)
  const open = openProp ?? uncontrolledOpen
  const [measured, setMeasured] = React.useState<number>()
  const startedAt = React.useRef<number | null>(null)
  const userToggled = React.useRef(false)

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )

  React.useEffect(() => {
    if (isStreaming) {
      startedAt.current ??= Date.now()
      if (autoToggle && !userToggled.current) setOpen(true)
      return
    }
    if (startedAt.current !== null) {
      setMeasured(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)))
      startedAt.current = null
      if (autoToggle && !userToggled.current) {
        const timer = setTimeout(() => setOpen(false), closeDelay)
        return () => clearTimeout(timer)
      }
    }
    // setOpen is stable for a given control mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStreaming, autoToggle, closeDelay])

  const value = React.useMemo(
    () => ({ isStreaming, duration: durationProp ?? measured }),
    [isStreaming, durationProp, measured]
  )

  return (
    <ReasoningContext.Provider value={value}>
      <CollapsiblePrimitive.Root
        className={cn("w-full text-sm", className)}
        data-bcn="reasoning"
        data-slot="reasoning"
        data-streaming={isStreaming ? "" : undefined}
        onOpenChange={(next) => {
          userToggled.current = true
          setOpen(next)
        }}
        open={open}
        {...props}
      />
    </ReasoningContext.Provider>
  )
}

export interface ReasoningTriggerProps extends CollapsiblePrimitive.Trigger.Props {
  /** Custom label. Receives the streaming state and the duration in seconds. */
  getLabel?: (state: ReasoningContextValue) => React.ReactNode
}

function defaultLabel({ isStreaming, duration }: ReasoningContextValue) {
  if (isStreaming) return "Thinking..."
  if (duration === undefined) return "Thought for a few seconds"
  return `Thought for ${duration} ${duration === 1 ? "second" : "seconds"}`
}

export function ReasoningTrigger({
  className,
  children,
  getLabel = defaultLabel,
  ...props
}: ReasoningTriggerProps) {
  const state = useReasoning()
  return (
    <CollapsiblePrimitive.Trigger
      className={cn(
        "group/reasoning-trigger inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-md text-muted-foreground transition-colors duration-100 outline-none [@media(hover:hover)]:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      data-bcn="reasoning"
      data-slot="reasoning-trigger"
      {...props}
    >
      {children ?? (
        <>
          <BrainIcon
            aria-hidden
            className={cn(state.isStreaming && "animate-pulse motion-reduce:animate-none")}
          />
          <span
            data-bcn="reasoning"
            data-slot="reasoning-label"
          >
            {getLabel(state)}
          </span>
          <ChevronDownIcon
            aria-hidden
            className="transition-transform duration-160 group-data-[panel-open]/reasoning-trigger:rotate-180 motion-reduce:transition-none"
          />
        </>
      )}
    </CollapsiblePrimitive.Trigger>
  )
}

export function ReasoningContent({
  className,
  children,
  ...props
}: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-160 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        className
      )}
      data-bcn="reasoning"
      data-slot="reasoning-content"
      {...props}
    >
      <div className="ms-2 mt-1 border-s-2 border-border ps-4 pb-1 text-sm/6 whitespace-pre-wrap text-muted-foreground [&_p+p]:mt-2">
        {children}
      </div>
    </CollapsiblePrimitive.Panel>
  )
}
