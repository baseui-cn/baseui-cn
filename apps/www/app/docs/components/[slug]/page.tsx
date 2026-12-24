import {
  ComponentPagination,
  ComponentPaginationButtons,
} from "@/components/docs/component-pagination"
import { notFound } from "next/navigation"
import { Fragment, Suspense } from "react"
import type React from "react"
import { mdxComponents, Callout } from "@/components/docs/mdx-components"
import { CodeBlock } from "@/components/docs/code-block"
import { CodeTabs } from "@/components/docs/code-tabs"
import { InstallTabs } from "@/components/docs/install-tabs"
import { PackageManagerTabs } from "@/components/docs/package-manager-tabs"
import { ComponentPreviewWrapper } from "@/components/docs/component-preview-wrapper"
import { DocsToc } from "@/components/docs/docs-toc"
import { DocsTocDropdown } from "@/components/docs/docs-toc"
import { getComponent } from "@/lib/registry"
import { getRegistryFileContent } from "@/lib/registry-server"
import { getDocsMarkdown, loadPreviewSources } from "@/lib/docs-markdown"
import { ComponentPreviewMdx } from "@/components/docs/component-preview-mdx"
import { ForAgents } from "@/components/docs/for-agents"
import { ComponentSource } from "@/components/docs/component-source"
import { DocsActionsMenu } from "@/components/docs/docs-actions-menu"
import type { Metadata } from "next"
import { cacheLife } from "next/cache"
import { siteConfig } from "@/lib/site-config"
import { TrackComponentView } from "@/components/shared/track-page-view"
import { TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { source } from "@/lib/source"

type TocItem = { title: string; url: string; depth: number; items?: TocItem[] }
type DocsPageData = {
  title?: string
  description?: string
  toc?: unknown
  body: React.ComponentType<{ components?: Record<string, unknown> }>
}

function normalizeToc(toc: unknown): TocItem[] {
  if (!Array.isArray(toc)) return []

  return toc.flatMap((item) => {
    const title = readTocTitle(item)

    if (!item || typeof item !== "object" || !title || typeof item.url !== "string") {
      return []
    }

    return [
      {
        title,
        url: item.url,
        depth: typeof item.depth === "number" ? item.depth : 2,
        items: normalizeToc("items" in item ? item.items : undefined),
      },
    ]
  })
}

function readTocTitle(value: unknown): string | null {
  if (!value || typeof value !== "object" || !("title" in value)) return null

  return readTocTitleNode(value.title)
}

function readTocTitleNode(value: unknown): string | null {
  if (typeof value === "string" || typeof value === "number") {
    const title = String(value).trim()
    return title.length > 0 ? title : null
  }

  if (Array.isArray(value)) {
    const title = value
      .map((item) => readTocTitleNode(item) ?? "")
      .join("")
      .trim()

    return title.length > 0 ? title : null
  }

  if (value && typeof value === "object" && "props" in value) {
    const props = value.props as { children?: unknown } | undefined
    return readTocTitleNode(props?.children)
  }

  return null
}

export async function generateStaticParams() {
  return source
    .generateParams()
    .filter((params) => Array.isArray(params.slug) && params.slug.length === 1)
    .map((params) => ({ slug: params.slug[0]! }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = source.getPage([slug])
  const comp = getComponent(slug)
  const title =
    page?.data.title ??
    comp?.label ??
    slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  const description =
    page?.data.description ?? comp?.description ?? `${title} component for Base UI.`
  const url = `${siteConfig.url}/docs/components/${slug}`

  return {
    title,
    description,
    openGraph: {
      title: `${title} - ${siteConfig.name}`,
      description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - baseui-cn`,
      description,
      images: ["/opengraph-image"],
    },
    alternates: {
      canonical: url,
    },
  }
}

function CodeBlockMdx(props: React.ComponentProps<typeof CodeBlock>) {
  return <CodeBlock {...props} />
}

function CodeTabsMdx(props: React.ComponentProps<typeof CodeTabs>) {
  return <CodeTabs {...props} />
}

function PackageManagerTabsMdx(props: React.ComponentProps<typeof PackageManagerTabs>) {
  return <PackageManagerTabs {...props} />
}

function TabsListMdx(props: React.ComponentProps<typeof TabsList>) {
  return <TabsList {...props} />
}

function TabsTriggerMdx(props: React.ComponentProps<typeof TabsTrigger>) {
  return <TabsTrigger {...props} />
}

function TabsContentMdx(props: React.ComponentProps<typeof TabsContent>) {
  return <TabsContent {...props} />
}

// The slug is read inside Suspense so a client navigation between component
// pages can show the fallback at once instead of waiting on the server. Every
// page is listed in generateStaticParams, so direct visits still get the full
// page as static HTML.
export default function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ComponentPageFallback />}>
      {params.then(({ slug }) => {
        if (!source.getPage([slug])) notFound()
        return <ComponentDoc slug={slug} />
      })}
    </Suspense>
  )
}

// Shaped like the page it stands in for: title, actions, description, preview
// and the Installation section.
function ComponentPageFallback() {
  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10">
      <div className="mx-auto w-full max-w-[80ch] min-w-0" aria-busy="true" aria-label="Loading">
        <div className="mb-8">
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-9 w-40 sm:h-10" />
            <div className="flex shrink-0 gap-2 pt-0.5 sm:pt-1">
              <Skeleton className="size-9" />
              <Skeleton className="hidden h-9 w-36 sm:block" />
            </div>
          </div>
          <Skeleton className="mt-3 h-5 w-full max-w-md" />
          <Skeleton className="mt-2 h-5 w-2/3 max-w-sm" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="mt-12 h-7 w-36" />
        <Skeleton className="mt-4 h-28 w-full rounded-xl" />
      </div>
      <div className="hidden flex-col gap-3 pt-2 xl:flex" aria-hidden="true">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-3 w-20" />
      </div>
    </div>
  )
}

async function ComponentDoc({ slug }: { slug: string }) {
  "use cache"
  cacheLife("max")

  const page = source.getPage([slug])!
  const docsPage = page as typeof page & { data: DocsPageData }

  const comp = getComponent(slug)
  const [registryData, previewSources, docsMarkdown] = await Promise.all([
    getRegistryFileContent(slug),
    loadPreviewSources(),
    getDocsMarkdown(slug),
  ])
  const sourceCode = registryData?.code ?? ""
  const title =
    docsPage.data.title ??
    comp?.label ??
    slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
  const description = docsPage.data.description ?? comp?.description
  const markdown = docsMarkdown ?? ""
  const pageUrl = `${siteConfig.url}/docs/components/${slug}`
  const toc = normalizeToc(docsPage.data.toc)
  const MDX = docsPage.data.body

  const components = {
    ...mdxComponents,
    Preview: ({ slug: previewSlug }: { slug: string }) => (
      <ComponentPreviewWrapper
        slug={previewSlug}
        code={sourceCode}
        previewCode={previewSources[`${previewSlug}-demo`] ?? previewSources[previewSlug] ?? ""}
      />
    ),
    ComponentPreview: ({ name }: { name: string }) => (
      <ComponentPreviewMdx name={name} code={sourceCode} previewCode={previewSources[name] ?? ""} />
    ),
    ComponentSource: ({ name, title: componentTitle }: { name: string; title?: string }) => (
      <ComponentSource
        name={name}
        title={getComponent(name)?.installedPath ?? componentTitle}
        code={sourceCode}
      />
    ),
    InstallTabs: (props: React.ComponentProps<typeof InstallTabs>) => (
      <InstallTabs {...props} installedPath={getComponent(props.slug)?.installedPath} />
    ),
    CodeBlock: CodeBlockMdx,
    CodeTabs: CodeTabsMdx,
    PackageManagerTabs: PackageManagerTabsMdx,
    TabsList: TabsListMdx,
    TabsTrigger: TabsTriggerMdx,
    TabsContent: TabsContentMdx,
    Callout,
    ForAgents,
  }

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10">
      <article className="mx-auto w-full max-w-[80ch] min-w-0">
        <TrackComponentView component={slug} />

        <div className="mb-8">
          <div className="flex items-start justify-between gap-3 max-[359px]:flex-wrap">
            <h1 className="min-w-0 text-[28px] leading-[36px] font-semibold tracking-tight sm:text-[32px] sm:leading-[40px]">
              {title}
            </h1>
            <div className="flex shrink-0 items-center gap-2 pt-0.5 sm:pt-1">
              {toc.length > 0 && <DocsTocDropdown toc={toc} className="xl:hidden!" />}
              <DocsActionsMenu markdown={markdown} pageUrl={pageUrl} title={title} />
              <ComponentPaginationButtons slug={slug} className="sm:hidden" />
            </div>
          </div>
          {description ? (
            <p className="mt-2 text-base text-muted-foreground sm:max-w-[80%] sm:text-balance">
              {description}
            </p>
          ) : null}
          {comp?.type === "block" && (
            <div className="mt-3 hidden flex-wrap items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span className="rounded bg-muted px-2 py-1 font-mono">{comp.installedPath}</span>
              <span>export</span>
              <span className="rounded bg-muted px-2 py-1 font-mono">
                {registryData?.exportName ?? comp.exportName}
              </span>
            </div>
          )}
          {comp && (comp.badge || comp.tags?.length) && (
            <div
              className={`mt-3 flex-wrap items-center gap-2 ${comp.badge ? "flex" : "hidden sm:flex"}`}
            >
              {comp.badge ? (
                <span className="rounded bg-foreground px-1.5 py-0.5 text-[12px] font-medium text-background">
                  {comp.badge}
                </span>
              ) : null}
              {comp.tags?.map((tag) => (
                <span
                  key={tag}
                  className="hidden rounded bg-muted px-2 py-0.5 font-mono text-[12px] text-muted-foreground sm:inline"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="docs-prose">
          <MDX components={components} />
        </div>

        {comp?.baseUIPrimitive && !comp.baseUIPrimitive.startsWith("native") && (
          <div className="mt-12 border-t border-border pt-[24px]">
            <h2 className="mb-1.5 text-sm font-semibold">API Reference</h2>
            <p className="text-sm text-muted-foreground">
              See the Base UI{" "}
              {/* One link per primitive, at Base UI's own page for it: a wrapper
                  such as Dropdown Menu or Color Picker has no page of its own. */}
              {comp.baseUIPrimitive.split(/\s*,\s*/).map((primitive, index, all) => (
                <Fragment key={primitive}>
                  {index > 0 && (index === all.length - 1 ? " and " : ", ")}
                  <a
                    href={`https://base-ui.com/react/components/${primitive
                      /* "RadioGroup + Radio": the parts share one page. */
                      .split(" + ")[0]
                      .replace(/([a-z])([A-Z])|([A-Z])([A-Z][a-z])/g, "$1$3-$2$4")
                      .toLowerCase()}#api-reference`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-foreground/80"
                  >
                    {primitive}
                  </a>
                </Fragment>
              ))}{" "}
              documentation for the full API reference, including all props, data attributes, and
              CSS classes.
            </p>
          </div>
        )}
        <ComponentPagination slug={slug} />
      </article>

      {toc.length > 0 && (
        <aside className="docs-toc sticky top-[88px] hidden self-start xl:block">
          <DocsToc toc={toc} />
        </aside>
      )}
    </div>
  )
}
