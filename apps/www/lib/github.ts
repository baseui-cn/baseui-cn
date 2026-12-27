import { cacheLife } from "next/cache"
import { siteConfig } from "@/lib/site-config"

const repo = new URL(siteConfig.github).pathname.replace(/^\/|\/$/g, "")

/**
 * The repository's star count, cached for an hour. Returns null when GitHub
 * can't be reached, so the header falls back to a plain GitHub link.
 */
export async function getGitHubStars(): Promise<number | null> {
  "use cache"
  cacheLife("hours")

  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return null
    const data = (await response.json()) as { stargazers_count?: unknown }
    return typeof data.stargazers_count === "number" ? data.stargazers_count : null
  } catch {
    return null
  }
}
