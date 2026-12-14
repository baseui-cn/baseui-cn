import { getDocsMarkdown, listDocsMarkdownSlugs } from "@/lib/docs-markdown"

// Serves each component page as Markdown. Reached through the
// /docs/components/:slug.md rewrite in next.config.mjs.
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  return (await listDocsMarkdownSlugs()).map((slug) => ({ slug }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const markdown = await getDocsMarkdown(slug)

  if (!markdown) {
    return new Response("Not found", { status: 404 })
  }

  return new Response(markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}
