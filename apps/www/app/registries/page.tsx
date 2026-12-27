import type { Metadata } from "next"
import "@/styles/landing.css"
import "@/styles/landing-v3.css"
import "@/styles/landing-ai.css"
import { ArrowUpRightIcon, LibraryIcon } from "lucide-react"
import { CodeBlock } from "@/components/docs/code-block"
import { CopyButton } from "@/components/shared/copy-button"
import { SiteFooter } from "@/components/shared/site-footer"
import { SiteHeader } from "@/components/shared/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/ui/empty-state"
import { displayFont } from "@/lib/fonts"
import { getGitHubStars } from "@/lib/github"
import { siteConfig } from "@/lib/site-config"
import registries from "@/public/registries.json"

const title = "Base UI Registries - Open Source Component Directory"
const description =
  "Open source React component registries built on Base UI and Tailwind CSS. Browse them, install with the shadcn CLI, or list your own."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/registries` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.url}/registries`,
    images: ["/baseui-cn-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/baseui-cn-og.png"],
  },
}

type Registry = (typeof registries)[number]

const guideUrl = `${siteConfig.github}/blob/main/CONTRIBUTING.md#listing-your-registry`
const editUrl = `${siteConfig.github}/edit/main/apps/www/public/registries.json`

const isOurs = (registry: Registry) => registry.name === "@baseui-cn"
const ours = registries.filter(isOurs)
const community = registries.filter((registry) => !isOurs(registry))

const rules: [string, string][] = [
  ["Built on Base UI", "Interactive parts use @base-ui/react. No Radix UI, Vaul or cmdk."],
  ["Styled with Tailwind CSS", "So the code fits the theme people already have."],
  ["Open source", "A public GitHub repository with a permissive license, such as MIT."],
  ["Installable", "In the shadcn registry format, with every item in the index available."],
]

const exampleEntry = `{
  "name": "@acme",
  "title": "Acme UI",
  "description": "Date and scheduling components.",
  "homepage": "https://acme.dev",
  "url": "https://acme.dev/r/{name}.json",
  "repository": "https://github.com/acme/ui",
  "license": "MIT"
}`

const exampleConfig = `{
  "registries": {
    "@acme": "https://acme.dev/r/{name}.json"
  }
}`

const exampleCommands = `# Read the code and its packages first
npx shadcn@latest view @acme/date-range

# Then copy it into your project
npx shadcn@latest add @acme/date-range`

function RegistryCard({ registry }: { registry: Registry }) {
  const config = `"${registry.name}": "${registry.url}"`

  return (
    <li className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-background p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-base font-semibold">{registry.title}</h3>
          <Badge variant={isOurs(registry) ? "default" : "outline"}>
            {isOurs(registry) ? "Maintained by us" : "Community"}
          </Badge>
        </div>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {registry.name} · {registry.license}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">{registry.description}</p>
      </div>
      <div className="mt-auto flex min-w-0 items-center gap-1 rounded-lg border border-border bg-muted/50 py-1 ps-3 pe-1">
        <code className="min-w-0 flex-1 truncate font-mono text-xs">{config}</code>
        <CopyButton size="icon-xs" text={config} />
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <a className="lp-link" href={registry.homepage} target="_blank" rel="noopener noreferrer">
          Website <span className="sr-only">for {registry.title}</span>
          <ArrowUpRightIcon size={14} aria-hidden="true" />
        </a>
        <a className="lp-link" href={registry.repository} target="_blank" rel="noopener noreferrer">
          Source <span className="sr-only">for {registry.title}</span>
          <ArrowUpRightIcon size={14} aria-hidden="true" />
        </a>
      </div>
    </li>
  )
}

export default async function RegistriesPage() {
  const stars = await getGitHubStars()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader stars={stars} />
      <main id="main-content" tabIndex={-1} className={`lp ${displayFont.variable} flex-1`}>
        <section className="lp-section pt-12! md:pt-16!" aria-labelledby="registries-title">
          <div className="lp-wrap">
            <header className="lp-showroom-head">
              <h1 id="registries-title">Registries built on Base UI.</h1>
              <p className="lp-lede">
                Open source components from other developers, on the same primitives as ours. The
                code is copied into your project, so it works next to what you already have.
              </p>
            </header>
            <h2 className="sr-only">Listed registries</h2>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...ours, ...community].map((registry) => (
                <RegistryCard key={registry.name} registry={registry} />
              ))}
              {community.length === 0 && (
                <li className="flex rounded-2xl border border-dashed border-border lg:col-span-2">
                  <EmptyState>
                    <EmptyStateHeader>
                      <EmptyStateMedia variant="icon">
                        <LibraryIcon aria-hidden="true" />
                      </EmptyStateMedia>
                      <EmptyStateTitle>No community registries yet</EmptyStateTitle>
                      <EmptyStateDescription>
                        Do you publish components built on Base UI? Yours can be the first.
                      </EmptyStateDescription>
                    </EmptyStateHeader>
                    <EmptyStateContent>
                      <Button variant="outline" render={<a href="#list-yours" />}>
                        List your registry
                      </Button>
                    </EmptyStateContent>
                  </EmptyState>
                </li>
              )}
            </ul>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="registries-install-title">
          <div className="lp-wrap grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h2 id="registries-install-title">Read it, then install it.</h2>
              <p className="mt-4 max-w-[54ch] text-muted-foreground">
                Community registries are written and hosted by their authors. We check that each one
                follows the rules below when it joins and every week after, but we don&apos;t review
                every line or maintain the code. Look at an item and the packages it adds before you
                install it.
              </p>
              <p className="mt-4 max-w-[54ch] text-muted-foreground">
                Copy a registry&apos;s line into <code>components.json</code>, then use the shadcn
                CLI.
              </p>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <CodeBlock filename="components.json" code={exampleConfig} />
              <CodeBlock filename="Terminal" code={exampleCommands} />
            </div>
          </div>
        </section>

        <section
          id="list-yours"
          className="lp-section scroll-mt-14"
          aria-labelledby="registries-submit-title"
        >
          <div className="lp-wrap grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h2 id="registries-submit-title">List your registry.</h2>
              <p className="mt-4 max-w-[54ch] text-muted-foreground">
                Add an entry to one file and open a pull request. You keep hosting your own code. An
                automatic check fetches your registry, then we review it.
              </p>
              <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                {rules.map(([rule, detail]) => (
                  <div key={rule} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <dt className="font-medium">{rule}</dt>
                    <dd className="text-muted-foreground">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <CodeBlock filename="registries.json" code={exampleEntry} />
              <div className="lp-actions">
                <Button render={<a href={editUrl} target="_blank" rel="noopener noreferrer" />}>
                  Add yours on GitHub <ArrowUpRightIcon aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  render={<a href={guideUrl} target="_blank" rel="noopener noreferrer" />}
                >
                  Read the guide
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
