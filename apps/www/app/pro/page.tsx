import type { Metadata } from "next"
import "@/styles/landing.css"
import "@/styles/landing-v3.css"
import "@/styles/landing-ai.css"
import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import { CodeBlock } from "@/components/docs/code-block"
import { ProDemo } from "@/components/shared/pro-demo"
import { SiteFooter } from "@/components/shared/site-footer"
import { SiteHeader } from "@/components/shared/site-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { displayFont } from "@/lib/fonts"
import { getGitHubStars } from "@/lib/github"
import { proBlocks, proLicenses, proStoreUrl, type ProBlock } from "@/lib/pro"
import { siteConfig } from "@/lib/site-config"

const title = "Pro Blocks - 3D React Blocks on Base UI"
const description =
  "Paid 3D blocks for React, built on Base UI and Tailwind CSS: a printed box designer and a home finder for new buildings."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/pro` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.url}/pro`,
    images: ["/baseui-cn-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/baseui-cn-og.png"],
  },
}

const installCommands = `# Once, with the access token from your order
npx baseui-cn@latest login

# Then add a block like any free one
npx baseui-cn@latest add @pro/packaging-studio`

const buyingFacts: [string, string][] = [
  [
    "Sold by White Leaf",
    "You pay on the White Leaf store, so the site changes when you go to buy.",
  ],
  [
    "Updates",
    "12 months of updates and new Pro blocks. After that, you keep the code you installed.",
  ],
  ["Delivery", "An access token for the baseui-cn CLI, which copies the source into your project."],
  ["License", "The full terms will be on the store's product page before anything goes on sale."],
  ["The free library", "Stays free and open source under the MIT license."],
]

function FactList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function BlockSection({ block }: { block: ProBlock }) {
  const titleId = `${block.name}-title`

  return (
    <section id={block.name} className="lp-section" aria-labelledby={titleId}>
      <div className="lp-wrap">
        <header className="lp-heading mb-8!">
          <div>
            <h2 id={titleId}>{block.label}</h2>
            <p>{block.tagline}</p>
          </div>
        </header>
        <ProDemo
          name={block.name}
          label={block.label}
          alt={block.alt}
          demoHeight={block.demoHeight}
          phoneHeight={block.phoneHeight}
        />
        <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <FactList title="What it does" items={block.features} />
          <FactList title="Who it's for" items={block.audience} />
          <FactList title="Good to know" items={block.limits} />
        </div>
      </div>
    </section>
  )
}

export default async function ProPage() {
  const stars = await getGitHubStars()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader stars={stars} />
      <main id="main-content" tabIndex={-1} className={`lp ${displayFont.variable} flex-1`}>
        <section
          className="lp-section pt-12! pb-14! md:pt-16! md:pb-20!"
          aria-labelledby="pro-title"
        >
          <div className="lp-wrap">
            {!proStoreUrl && (
              <Badge className="mb-5" variant="outline">
                Not on sale yet
              </Badge>
            )}
            <header className="lp-showroom-head mb-0! px-0!">
              <h1 id="pro-title">3D blocks that help you sell.</h1>
              <p className="lp-lede">
                Some things are hard to buy from a photo. These paid blocks let customers design the
                box or look around the building first, right on your page.
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                All Pro blocks from ${proLicenses[0].price}, paid once.{" "}
                <a href="#buy" className="text-foreground underline underline-offset-4">
                  See prices
                </a>
              </p>
            </header>
          </div>
        </section>

        {proBlocks.map((block) => (
          <BlockSection key={block.name} block={block} />
        ))}

        <section className="lp-section" aria-labelledby="pro-code-title">
          <div className="lp-wrap grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h2 id="pro-code-title">Your data in, orders and enquiries out.</h2>
              <p className="mt-4 max-w-[54ch] text-muted-foreground">
                Each block is a React component that takes your data and calls your functions. The
                controls are the free baseui-cn components, so they follow your theme in light and
                dark.
              </p>
              <p className="mt-4 max-w-[54ch] text-muted-foreground">
                The 3D view uses three.js, which loads after your page. It runs on WebGPU or WebGL
                2, and a flat view takes over where a browser has neither.
              </p>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              {proBlocks.map((block) => (
                <CodeBlock key={block.name} filename={`${block.name}.tsx`} code={block.usage} />
              ))}
            </div>
          </div>
        </section>

        <section id="buy" className="lp-section" aria-labelledby="pro-buy-title">
          <div className="lp-wrap grid gap-x-16 gap-y-8 lg:grid-cols-2">
            <div>
              <h2 id="pro-buy-title">
                {proStoreUrl ? "How buying works." : "How buying will work."}
              </h2>
              <p className="mt-4 text-muted-foreground">
                One payment covers all the Pro blocks. Prices are in US dollars, plus tax where it
                applies.
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {proLicenses.map((license) => (
                  <li key={license.name} className="rounded-lg border border-border p-5">
                    <h3 className="text-sm font-semibold">{license.name}</h3>
                    <p className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-semibold tracking-tight">
                        ${license.price}
                      </span>
                      <span className="text-sm text-muted-foreground">one-time</span>
                    </p>
                    <p className="mt-3 text-sm text-muted-foreground">{license.covers}</p>
                  </li>
                ))}
              </ul>
              <dl className="mt-6 divide-y divide-border border-y border-border text-sm">
                {buyingFacts.map(([fact, detail]) => (
                  <div key={fact} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <dt className="font-medium">{fact}</dt>
                    <dd className="text-muted-foreground">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <CodeBlock filename="After you buy" code={installCommands} />
              <div className="lp-actions">
                {proStoreUrl && (
                  <Button
                    render={<a href={proStoreUrl} target="_blank" rel="noopener noreferrer" />}
                  >
                    Buy on the White Leaf store <ArrowUpRightIcon aria-hidden="true" />
                  </Button>
                )}
                <Button variant="outline" render={<Link href="/#blocks" />}>
                  Browse the free blocks <ArrowRightIcon aria-hidden="true" />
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
