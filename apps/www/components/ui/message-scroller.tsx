/*! @license MIT | baseui-cn/message-scroller | https://baseui-cn.com */
"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { ArrowDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

interface MessageScrollerContextValue {
  /** True while the viewport is scrolled to (or near) the newest message. */
  isAtBottom: boolean
  scrollToBottom: (behavior?: ScrollBehavior) => void
  viewportRef: React.RefObject<HTMLDivElement | null>
}

const MessageScrollerContext = React.createContext<MessageScrollerContextValue | null>(null)

export function useMessageScroller(): MessageScrollerContextValue {
  const context = React.useContext(MessageScrollerContext)
  if (!context) {
    throw new Error("useMessageScroller must be used inside <MessageScroller>.")
  }
  return context
}

export interface MessageScrollerProps extends ScrollAreaPrimitive.Root.Props {
  /** Distance from the bottom, in pixels, that still counts as "at the bottom". */
  threshold?: number
  /** Scroll behavior used while new content streams in. */
  followBehavior?: ScrollBehavior
  /** Start scrolled to the newest message. Defaults to true. */
  initialScrollToBottom?: boolean
  /**
   * The "jump to latest" button rendered over the viewport. Pass `false` to hide it,
   * or your own `<MessageScrollerButton />` to customize it.
   */
  scrollButton?: boolean | React.ReactNode
}

/**
 * A scroll container for a conversation. It keeps the newest message in view
 * while content streams in, and stops following as soon as the reader scrolls up.
 */
export function MessageScroller({
  className,
  children,
  threshold = 48,
  followBehavior = "instant",
  initialScrollToBottom = true,
  scrollButton = true,
  ...props
}: MessageScrollerProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const followingRef = React.useRef(true)
  const [isAtBottom, setIsAtBottom] = React.useState(true)

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const viewport = viewportRef.current
    if (!viewport) return
    followingRef.current = true
    setIsAtBottom(true)
    viewport.scrollTo({ top: viewport.scrollHeight, behavior })
  }, [])

  React.useLayoutEffect(() => {
    if (initialScrollToBottom) scrollToBottom("instant")
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!viewport || !content) return

    let lastScrollTop = viewport.scrollTop
    const onScroll = () => {
      const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
      const atBottom = distance <= threshold
      // Scrolling up is the reader's intent to stop following.
      if (viewport.scrollTop < lastScrollTop && !atBottom) followingRef.current = false
      if (atBottom) followingRef.current = true
      lastScrollTop = viewport.scrollTop
      setIsAtBottom(atBottom)
    }

    const observer = new ResizeObserver(() => {
      if (followingRef.current) {
        viewport.scrollTo({ top: viewport.scrollHeight, behavior: followBehavior })
      } else {
        onScroll()
      }
    })
    observer.observe(content)
    observer.observe(viewport)
    viewport.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      observer.disconnect()
      viewport.removeEventListener("scroll", onScroll)
    }
  }, [threshold, followBehavior])

  const value = React.useMemo(
    () => ({ isAtBottom, scrollToBottom, viewportRef }),
    [isAtBottom, scrollToBottom]
  )

  return (
    <MessageScrollerContext.Provider value={value}>
      <ScrollAreaPrimitive.Root
        className={cn("relative flex size-full min-h-0 flex-col overflow-hidden", className)}
        data-at-bottom={isAtBottom ? "" : undefined}
        data-bcn="message-scroller"
        data-slot="message-scroller"
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          aria-label="Messages"
          className="h-full overscroll-y-contain rounded-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          data-bcn="message-scroller"
          data-slot="message-scroller-viewport"
          ref={viewportRef}
          role="log"
        >
          <div data-bcn="message-scroller" data-slot="message-scroller-sizer" ref={contentRef}>
            {children}
          </div>
        </ScrollAreaPrimitive.Viewport>
        <ScrollAreaPrimitive.Scrollbar
          className="m-1 flex w-1.5 opacity-0 transition-opacity delay-300 data-hovering:opacity-100 data-hovering:delay-0 data-hovering:duration-100 data-scrolling:opacity-100 data-scrolling:delay-0 data-scrolling:duration-100"
          orientation="vertical"
        >
          <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-foreground/20" />
        </ScrollAreaPrimitive.Scrollbar>
        {scrollButton === true ? <MessageScrollerButton /> : scrollButton || null}
      </ScrollAreaPrimitive.Root>
    </MessageScrollerContext.Provider>
  )
}

export function MessageScrollerContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6", className)}
      data-bcn="message-scroller"
      data-slot="message-scroller-content"
      {...props}
    />
  )
}

export function MessageScrollerEmpty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-h-60 flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-muted-foreground [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground",
        className
      )}
      data-bcn="message-scroller"
      data-slot="message-scroller-empty"
      {...props}
    />
  )
}

export function MessageScrollerButton({
  className,
  children,
  "aria-label": ariaLabel = "Scroll to latest message",
  onClick,
  ...props
}: ButtonProps) {
  const { isAtBottom, scrollToBottom } = useMessageScroller()
  return (
    <Button
      aria-hidden={isAtBottom || undefined}
      aria-label={ariaLabel}
      className={cn(
        "absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-background shadow-md transition-[opacity,translate] duration-160 motion-reduce:transition-none data-[hidden]:pointer-events-none data-[hidden]:translate-y-2 data-[hidden]:opacity-0",
        className
      )}
      data-hidden={isAtBottom ? "" : undefined}
      data-bcn="message-scroller"
      data-slot="message-scroller-button"
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollToBottom("smooth")
      }}
      size="icon-sm"
      tabIndex={isAtBottom ? -1 : undefined}
      variant="outline"
      {...props}
    >
      {children ?? <ArrowDownIcon />}
    </Button>
  )
}
