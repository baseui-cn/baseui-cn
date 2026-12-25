"use client"

import * as React from "react"

export type PreviewComponent = React.ComponentType<Record<string, never>>
export type PreviewStatus = "loading" | "ready" | "missing" | "error"

/** `select-demo` falls back to `select` when there is no demo with the longer name. */
export function resolvePreviewComponent(
  previewMap: Record<string, React.ComponentType>,
  slug: string
): PreviewComponent | null {
  let candidate = slug

  while (candidate) {
    if (Object.hasOwn(previewMap, candidate)) {
      return previewMap[candidate] as PreviewComponent
    }

    const lastHyphen = candidate.lastIndexOf("-")
    if (lastHyphen === -1) {
      break
    }

    candidate = candidate.slice(0, lastHyphen)
  }

  return null
}

export function usePreviewComponent(slug: string) {
  const [Preview, setPreview] = React.useState<PreviewComponent | null>(null)
  const [status, setStatus] = React.useState<PreviewStatus>("loading")

  React.useEffect(() => {
    let cancelled = false

    async function loadPreview() {
      setStatus("loading")

      try {
        const previewModule = await import("@/components/previews/component-previews-map")
        if (cancelled) {
          return
        }

        const resolvedPreview = resolvePreviewComponent(previewModule.previewMap, slug)
        setPreview(() => resolvedPreview)
        setStatus(resolvedPreview ? "ready" : "missing")
      } catch {
        if (!cancelled) {
          setPreview(null)
          setStatus("error")
        }
      }
    }

    void loadPreview()

    return () => {
      cancelled = true
    }
  }, [slug])

  return { Preview, status }
}
