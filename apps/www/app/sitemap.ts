import { components } from "@/lib/registry"
import { siteConfig } from "@/lib/site-config"
import type { MetadataRoute } from "next"
import { cacheLife } from "next/cache"

// Cached so the sitemap is built once per deploy, stamped with the build time.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache"
  cacheLife("max")

  const base = siteConfig.url
  const now = new Date()

  const staticPages = [
    { url: base, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/ai`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/pro`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/registries`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${base}/docs/installation`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${base}/docs/theming`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/docs/llms`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/docs/mcp`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/docs/changelog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ] as MetadataRoute.Sitemap

  const componentPages = components.map((c) => ({
    url: `${base}/docs/components/${c.name}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  return [...staticPages, ...componentPages]
}
