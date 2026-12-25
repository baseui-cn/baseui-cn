"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { PREVIEW_HEIGHT_MESSAGE, previewFrameUrl, type PreviewTheme } from "@/lib/preview-frame"

const PHONE_WIDTH = 390
// Popups open inside the frame, so it keeps room for them around a small demo.
const PHONE_HEIGHT = { min: 520, max: 720 }
const DESKTOP_HEIGHT = { min: 380, max: 900 }
// Tailwind's `md`. A frame narrower than this would switch demos to their phone
// layout, so on desktop it is laid out at this width and scaled down to fit.
const DESKTOP_MIN_WIDTH = 768

function clamp(value: number, { min, max }: { min: number; max: number }) {
  return Math.min(max, Math.max(min, value))
}

export function PreviewFrame({
  name,
  theme,
  phone,
}: {
  name: string
  theme: PreviewTheme
  phone: boolean
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const frameRef = React.useRef<HTMLIFrameElement>(null)
  const [availableWidth, setAvailableWidth] = React.useState(0)
  const [contentHeight, setContentHeight] = React.useState<number | null>(null)

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailableWidth(entry.contentRect.width)
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return
      if (event.data?.type !== PREVIEW_HEIGHT_MESSAGE) return
      setContentHeight(Number(event.data.height) || 0)
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  const onDesktop = availableWidth > 0 && window.innerWidth >= DESKTOP_MIN_WIDTH
  const width = phone
    ? Math.min(PHONE_WIDTH, availableWidth || PHONE_WIDTH)
    : onDesktop
      ? Math.max(availableWidth, DESKTOP_MIN_WIDTH)
      : availableWidth
  const scale = phone || !width ? 1 : availableWidth / width
  const height = clamp(contentHeight ?? 0, phone ? PHONE_HEIGHT : DESKTOP_HEIGHT)

  return (
    <div
      ref={containerRef}
      className={cn("relative flex justify-center", phone && "py-6")}
      aria-busy={contentHeight === null}
    >
      <div
        className={cn(
          "overflow-hidden",
          phone && "box-content rounded-[28px] border-[6px] border-border shadow-sm"
        )}
        style={{ width: width * scale || "100%", height: height * scale }}
      >
        <iframe
          ref={frameRef}
          // A new document per theme: the old one would keep its own state.
          key={theme}
          src={previewFrameUrl(name, theme)}
          title={`${name} preview, ${theme} theme${phone ? ", phone width" : ""}`}
          className={cn(
            "block origin-top-left border-0 transition-opacity duration-150 motion-reduce:transition-none",
            contentHeight === null && "opacity-0"
          )}
          style={{ width, height, transform: scale < 1 ? `scale(${scale})` : undefined }}
        />
      </div>
      {contentHeight === null && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
          Loading preview...
        </p>
      )}
    </div>
  )
}
