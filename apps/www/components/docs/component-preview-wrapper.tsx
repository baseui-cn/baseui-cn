"use client"

import * as React from "react"
import { ComponentPreview } from "./component-preview"
import { usePreviewComponent } from "./use-preview-component"

interface ComponentPreviewWrapperProps {
  slug: string
  registrySlug?: string
  code: string
  previewCode?: string
}

class PreviewErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidUpdate(prevProps: { children: React.ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false })
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }

    return this.props.children
  }
}

export function ComponentPreviewWrapper({
  slug,
  registrySlug: _registrySlug,
  code,
  previewCode,
}: ComponentPreviewWrapperProps) {
  const displayCode = previewCode || code
  const { Preview, status } = usePreviewComponent(slug)

  const fallback = (
    <div className="text-sm text-muted-foreground">
      {status === "loading" ? "Loading preview..." : "Preview unavailable"}
    </div>
  )

  return (
    <ComponentPreview
      name={slug}
      preview={
        Preview ? (
          <PreviewErrorBoundary fallback={fallback}>
            <Preview />
          </PreviewErrorBoundary>
        ) : (
          fallback
        )
      }
      code={displayCode}
    />
  )
}
