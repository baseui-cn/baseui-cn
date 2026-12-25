import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { PreviewFrameContent } from "@/components/docs/preview-frame-content"

export const metadata: Metadata = {
  title: "Component preview",
  robots: { index: false, follow: false },
}

export function generateStaticParams() {
  return [{ theme: "light" }, { theme: "dark" }]
}

// One demo on an empty page, shown in a frame by the preview toolbar. The demo
// comes from ?name=, and ThemeProvider reads the theme from the path.
export default function PreviewPage({ params }: { params: Promise<{ theme: string }> }) {
  return (
    <Suspense>
      {params.then(({ theme }) => {
        if (theme !== "light" && theme !== "dark") notFound()
        return <PreviewFrameContent />
      })}
    </Suspense>
  )
}
