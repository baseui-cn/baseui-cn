"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { PREVIEW_HEIGHT_MESSAGE } from "@/lib/preview-frame"
import { usePreviewComponent } from "./use-preview-component"

export function PreviewFrameContent() {
  const { Preview, status } = usePreviewComponent(useSearchParams().get("name") ?? "")
  const contentRef = React.useRef<HTMLDivElement>(null)

  // Tell the docs page how tall the demo is so the frame can fit it.
  React.useEffect(() => {
    const content = contentRef.current
    if (!content || status === "loading" || window.parent === window) return
    const observer = new ResizeObserver(() => {
      window.parent.postMessage(
        { type: PREVIEW_HEIGHT_MESSAGE, height: Math.ceil(content.getBoundingClientRect().height) },
        window.location.origin
      )
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [status])

  return (
    <main className="flex min-h-dvh flex-col justify-center">
      <div ref={contentRef} className="p-4 md:p-6">
        <div className="preview-specimen">
          {Preview ? (
            <Preview />
          ) : status === "loading" ? null : (
            <p className="text-sm text-muted-foreground">Preview unavailable</p>
          )}
        </div>
      </div>
    </main>
  )
}
