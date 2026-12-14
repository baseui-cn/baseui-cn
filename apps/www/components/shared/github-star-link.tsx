"use client"

import { siteConfig } from "@/lib/site-config"
import { trackExternalLink } from "@/lib/events"
import { cn } from "@/lib/utils"

function formatStars(stars: number): string {
  if (stars < 1000) return String(stars)
  return `${(stars / 1000).toFixed(stars < 10_000 ? 1 : 0).replace(/\.0$/, "")}k`
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  )
}

/**
 * The header's GitHub link. With a star count it reads as a "Star" button,
 * without one it stays an icon link.
 */
export function GitHubStarLink({
  stars,
  className,
}: {
  stars?: number | null
  className?: string
}) {
  const hasStars = typeof stars === "number"

  if (!hasStars) {
    return (
      <a
        href={siteConfig.github}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("site-icon-link", className)}
        aria-label="baseui-cn on GitHub"
        title="baseui-cn on GitHub"
        onClick={() => trackExternalLink(siteConfig.github)}
      >
        <GitHubIcon className="h-4 w-4" />
      </a>
    )
  }

  const label = `Star baseui-cn on GitHub, ${stars.toLocaleString("en-US")} ${stars === 1 ? "star" : "stars"}`

  return (
    <a
      href={siteConfig.github}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      onClick={() => trackExternalLink(siteConfig.github)}
      className={cn(
        "ml-1 h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        className
      )}
    >
      <GitHubIcon className="h-4 w-4" />
      <span>Star</span>
      <span aria-hidden="true" className="h-3.5 w-px bg-border" />
      <span className="tabular-nums text-foreground">{formatStars(stars)}</span>
    </a>
  )
}
