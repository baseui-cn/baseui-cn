import { readFile } from "fs/promises"
import { cacheLife } from "next/cache"
import { join } from "path"
import { agentInstallMarkdown } from "@/lib/agent-install"

const GENERATED_DIR = join(process.cwd(), "lib/__generated__")

// These files are generated before the build, so their contents only change
// with a deploy. Caching the reads lets pages that use them prerender.
async function readJson(file: string): Promise<Record<string, string>> {
  "use cache"
  cacheLife("max")

  try {
    return JSON.parse(await readFile(join(GENERATED_DIR, file), "utf-8"))
  } catch {
    return {}
  }
}

export function loadPreviewSources() {
  return readJson("preview-sources.json")
}

export async function listDocsMarkdownSlugs() {
  return Object.keys(await readJson("docs-markdown.json"))
}

/**
 * The Markdown for a component page, with each `<ComponentPreview name="..." />`
 * replaced by the demo's source so readers and AI tools see real code, and
 * `<ForAgents name="..." />` by the calls and commands its panel shows.
 */
export async function getDocsMarkdown(slug: string): Promise<string | null> {
  const [docs, previews] = await Promise.all([readJson("docs-markdown.json"), loadPreviewSources()])
  const markdown = docs[slug]
  if (!markdown) return null

  return markdown
    .replace(/<ForAgents\s+name="([^"]+)"\s*\/>/g, (_tag, name: string) =>
      agentInstallMarkdown(name)
    )
    .replace(/<ComponentPreview\s+name="([^"]+)"[^>]*\/>/g, (tag, name: string) => {
      const code = previews[name]?.trim()
      return code ? "```tsx\n" + code + "\n```" : tag
    })
}
