"use client"

import "@/styles/globals.css"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/blocks"
import { TriangleAlertIcon } from "lucide-react"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background text-foreground antialiased">
        <EmptyState
          size="lg"
          icon={<TriangleAlertIcon size={24} aria-hidden="true" />}
          title="Something went wrong"
          description="The page hit an unexpected error. Try again, or reload the page."
          action={<Button onClick={() => reset()}>Try again</Button>}
        />
      </body>
    </html>
  )
}
