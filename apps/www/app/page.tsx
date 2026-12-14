import type { Metadata } from "next"
import "@/styles/landing.css"
import "@/styles/landing-v3.css"
import Link from "next/link"
import { SiteHeader } from "@/components/shared/site-header"
import { getGitHubStars } from "@/lib/github"
import { SiteFooter } from "@/components/shared/site-footer"
import { HomeShowcase } from "@/components/shared/home-showcase"
import { SetupBuilder, QuickInstall, CreateProjectTrigger } from "@/components/shared/setup-builder"
import { HomeThemeProvider } from "@/components/shared/home-theme-provider"
import { HomeThemePreview } from "@/components/shared/home-theme-preview"
import { latestChangelogEntry } from "@/lib/changelog"
import { components } from "@/lib/registry"
import { siteConfig } from "@/lib/site-config"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/blocks"
import { HeroStage, HeroThemePicker } from "@/components/shared/home-hero-stage"
import { Schibsted_Grotesk } from "next/font/google"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BracesIcon,
  CodeIcon,
  CommandIcon,
  FileCodeIcon,
  FolderIcon,
  GitBranchIcon,
  KeyboardIcon,
  LayersIcon,
  LayoutTemplateIcon,
} from "lucide-react"

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
})

export const dynamic = "force-dynamic"

const homeKeywords = [
  "base ui components",
  "base ui react components",
  "shadcn base ui components",
  "shadcn style base ui",
  "base ui component library",
  "tailwind css components",
  "nextjs ui components",
]

export const metadata: Metadata = {
  alternates: {
    canonical: siteConfig.url,
  },
  title: "Base UI Components for React - shadcn-style Registry",
  description:
    "Copy-paste React components built with Base UI and Tailwind CSS, including buttons, forms, data display, OTP fields, and production-ready date and time pickers.",
  keywords: homeKeywords,
  openGraph: {
    title: "Base UI Components for React - shadcn-style Registry",
    description:
      "Copy-paste React components built with Base UI and Tailwind CSS, including buttons, forms, data display, OTP fields, and production-ready date and time pickers.",
    url: siteConfig.url,
    images: ["/baseui-cn-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Base UI Components for React - shadcn-style Registry",
    description:
      "Copy-paste React components built with Base UI and Tailwind CSS, including buttons, forms, data display, OTP fields, and production-ready date and time pickers.",
    images: ["/baseui-cn-og.png"],
  },
}

const componentCount = components.filter((c) => c.type === "component").length
const blockCount = components.filter((c) => c.type === "block").length
const homeFaqs = [
  {
    question: "Is baseui-cn a shadcn-style registry for Base UI components?",
    answer:
      "Yes. baseui-cn gives you the same copy-and-own developer experience people expect from shadcn-style tools, but the components are built on Base UI primitives instead of a mixed stack.",
  },
  {
    question: "Why use Base UI components instead of mixing Radix, Vaul, Sonner, and cmdk?",
    answer:
      "Because overlays compose more reliably when they share one primitive layer. baseui-cn keeps drawers, dialogs, selects, comboboxes, and toasts on Base UI so focus, portals, and layering stay consistent.",
  },
  {
    question: "Do I keep the code after installing a component?",
    answer:
      "Yes. Components are copied directly into your project, so you can edit the code, theme it with Tailwind CSS, and ship it without depending on a runtime component package.",
  },
]

export default async function HomePage() {
  const stars = await getGitHubStars()
  const homeStructuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "Base UI Components for React",
        url: siteConfig.url,
        description:
          "Copy-paste React components built with Base UI and Tailwind CSS, including production-ready date and time pickers.",
        keywords: homeKeywords.join(", "),
      },
      {
        "@type": "FAQPage",
        mainEntity: homeFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      {
        "@type": "ItemList",
        name: "baseui-cn components",
        numberOfItems: componentCount + blockCount,
        itemListElement: components.slice(0, 8).map((component, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: component.label,
          url: `${siteConfig.url}/docs/components/${component.name}`,
        })),
      },
    ],
  }

  return (
    <HomeThemeProvider>
      <SiteHeader stars={stars} />
      <main id="main-content" tabIndex={-1} className={`home-page lp ${display.variable} flex-1`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData) }}
        />
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <Link href={`/docs/changelog#${latestChangelogEntry.slug}`} className="lp-release">
                <span className="lp-release-dot" aria-hidden="true" />
                {latestChangelogEntry.title}
              </Link>
              <h1 id="lp-hero-title">Components you own, built on Base UI.</h1>
              <p className="lp-lede">
                Accessible React components for Tailwind CSS. Pick a look, run one command, and the
                source lands in your project, ready to edit.
              </p>
              <HeroThemePicker />
              <div className="lp-actions">
                <CreateProjectTrigger />
                <Button
                  size="xl"
                  variant="outline"
                  render={<Link href="/docs/components/button" />}
                >
                  Browse components
                </Button>
              </div>
              <p className="lp-frameworks">
                Works with Next.js, TanStack Start, React Router, Vite and any React app.
              </p>
            </div>
            <HeroStage />
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-showcase-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-showcase-title">Real components, working together.</h2>
                <p>
                  Filter work, pick a date, edit a task. Everything here is the library itself, not
                  a screenshot.
                </p>
              </div>
              <Link className="lp-link" href="/docs/components/data-grid">
                Explore data components <ArrowUpRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <HomeShowcase />
          </div>
        </section>

        <section className="lp-section lp-why" aria-labelledby="lp-why-title">
          <div className="lp-wrap lp-why-grid">
            <header className="lp-why-intro">
              <h2 id="lp-why-title">One behaviour layer underneath everything.</h2>
              <p>
                Base UI comes from the people behind Radix, Material UI and Floating UI. Every
                baseui-cn component sits on it, so overlays, focus and keyboard support agree with
                each other.
              </p>
              <a
                href="https://base-ui.com/react/overview/about"
                className="lp-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Meet Base UI <ArrowUpRightIcon size={14} aria-hidden="true" />
              </a>
            </header>
            <ul className="lp-why-list">
              {[
                {
                  icon: KeyboardIcon,
                  title: "Keyboard and focus, handled",
                  text: "Arrow keys, focus return and screen reader semantics come from the primitives, not from each component.",
                },
                {
                  icon: LayersIcon,
                  title: "Layers that cooperate",
                  text: "A Select inside a Drawer or a Toast over a Dialog just works. Browser tests check it on every change.",
                },
                {
                  icon: CodeIcon,
                  title: "Room to compose",
                  text: "Unstyled primitives underneath. Your markup, styles and composition on top.",
                },
              ].map((item) => (
                <li key={item.title}>
                  <item.icon size={18} aria-hidden="true" />
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-own-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-own-title">From one command to code you own.</h2>
                <p>
                  The CLI finds your framework, package manager and workspace, then copies plain
                  TypeScript into your repo. There is no baseui-cn runtime to depend on.
                </p>
              </div>
              <Link className="lp-link" href="/docs/installation">
                Read the installation guide <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <div className="lp-own-grid">
              <div className="lp-own-step">
                <p className="lp-step">
                  <span aria-hidden="true">1</span> Install
                </p>
                <QuickInstall />
              </div>
              <div className="lp-own-step">
                <p className="lp-step">
                  <span aria-hidden="true">2</span> Edit
                </p>
                <div className="source-exhibit">
                  <div className="source-tree">
                    <span>
                      <FolderIcon size={14} aria-hidden="true" /> my-app
                    </span>
                    <span>
                      <FolderIcon size={14} aria-hidden="true" /> components / ui
                    </span>
                    <span>
                      <FileCodeIcon size={14} aria-hidden="true" /> button.tsx{" "}
                      <span>yours to edit</span>
                    </span>
                  </div>
                  <pre tabIndex={0} role="region" aria-label="Editable component source example">
                    <code>
                      <span className="source-comment">{"// Your component. Your decisions."}</span>
                      {"\n"}
                      <span className="source-keyword">import</span>{" "}
                      {"{ Button as ButtonPrimitive }"}
                      {"\n"} <span className="source-keyword">from</span>{" "}
                      <span className="source-string">{'"@base-ui/react/button"'}</span>
                      {"\n\n"}
                      <span className="source-keyword">export function</span> Button(props) {"{"}
                      {"\n"} <span className="source-keyword">return</span> &lt;ButtonPrimitive{" "}
                      {"{...props}"} /&gt;{"\n"}
                      {"}"}
                    </code>
                  </pre>
                  <div className="source-exhibit-footer">
                    <GitBranchIcon size={14} aria-hidden="true" /> Tracked in your repo. Shipped
                    with your app.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-theme-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-theme-title">Theme it with plain CSS variables.</h2>
                <p>
                  26 familiar variables, light and dark considered together. No proprietary names to
                  learn.
                </p>
              </div>
              <Link href="/docs/theming" className="lp-link">
                Explore theming <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <HomeThemePreview />
          </div>
        </section>

        <section id="blocks" className="lp-section" aria-labelledby="lp-library-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-library-title">
                  {componentCount} components and {blockCount} blocks to start from.
                </h2>
                <p>Inputs, overlays and data display, plus blocks composed from them.</p>
              </div>
              <Link href="/docs/components/button" className="lp-link">
                Browse all components <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <div className="lp-library">
              {[
                {
                  title: "Inputs and choices",
                  icon: CommandIcon,
                  names: ["input", "select", "combobox", "command", "date-picker", "time-picker"],
                },
                {
                  title: "Layers and focus",
                  icon: LayersIcon,
                  names: ["dialog", "drawer", "popover", "dropdown-menu", "tooltip", "toast"],
                },
                {
                  title: "Structure and data",
                  icon: BracesIcon,
                  names: ["tabs", "accordion", "table", "data-grid", "card", "scroll-area"],
                },
              ].map((group) => (
                <div key={group.title} className="lp-library-group">
                  <h3>
                    <group.icon size={16} aria-hidden="true" /> {group.title}
                  </h3>
                  <ul>
                    {group.names.map((name) => {
                      const c = components.find((item) => item.name === name)
                      return c ? (
                        <li key={name}>
                          <Link href={`/docs/components/${name}`}>{c.label}</Link>
                        </li>
                      ) : null
                    })}
                  </ul>
                </div>
              ))}
              <div className="lp-library-group lp-library-blocks">
                <h3>
                  <LayoutTemplateIcon size={16} aria-hidden="true" /> Blocks
                </h3>
                <div className="lp-block-preview">
                  <EmptyState
                    icon={<LayersIcon size={18} aria-hidden="true" />}
                    title="Make room for your next idea."
                    description="A clear next step, even when there's nothing to show."
                  />
                </div>
                <ul>
                  {components
                    .filter((c) => c.type === "block")
                    .map((block) => (
                      <li key={block.name}>
                        <Link href={`/docs/components/${block.name}`}>{block.label}</Link>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section lp-agents" aria-labelledby="lp-agents-title">
          <div className="lp-wrap lp-agents-grid">
            <div>
              <h2 id="lp-agents-title">Built for AI coding agents.</h2>
              <p>
                llms.txt, Markdown docs for every component and rules that keep your agent on Base
                UI instead of guessing.
              </p>
              <Link href="/docs/llms" className="lp-link">
                Set up your agent <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </div>
            <pre
              className="lp-agents-code"
              tabIndex={0}
              role="region"
              aria-label="Excerpt from llms.txt"
            >
              <code>
                <span className="source-comment">{"## Rules for AI agents"}</span>
                {"\n\n1. Use the render prop on triggers and close parts. Never asChild."}
                {"\n2. Install with `npx baseui-cn add <name>` instead of writing a"}
                {"\n   component from scratch."}
                {"\n4. Do NOT add Vaul, @radix-ui/*, cmdk or sonner. Drawer, Toast and"}
                {"\n   Command already cover them."}
                {"\n5. Overlays share one Base UI portal system: no z-index wrappers"}
                {"\n   are needed when nesting."}
              </code>
            </pre>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq">
            <h2 id="lp-faq-title">Questions</h2>
            <div>
              {homeFaqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="lp-wrap">
            <h2 id="lp-final-title">Start with components you actually own.</h2>
            <div className="lp-actions">
              <CreateProjectTrigger />
              <Button size="xl" variant="outline" render={<Link href="/docs/components/button" />}>
                Browse components
              </Button>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <SetupBuilder />
    </HomeThemeProvider>
  )
}
