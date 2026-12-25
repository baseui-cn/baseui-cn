"use client"

import { Analytics } from "@vercel/analytics/react"

// Preview frames load inside a docs page that is already counted.
export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => (new URL(event.url).pathname.startsWith("/preview/") ? null : event)}
    />
  )
}
