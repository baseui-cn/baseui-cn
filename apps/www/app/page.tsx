import type { Metadata } from "next"
import "@/styles/landing.css"
import "@/styles/landing-v3.css"
import "@/styles/landing-ai.css"
import Link from "next/link"
import { SiteHeader } from "@/components/shared/site-header"
import { getGitHubStars } from "@/lib/github"
import { SiteFooter } from "@/components/shared/site-footer"
import { HomeShowcase } from "@/components/shared/home-showcase"
import { SetupBuilder, CreateProjectTrigger } from "@/components/shared/setup-builder"
import { HomeThemeProvider } from "@/components/shared/home-theme-provider"
import { HomeThemePreview } from "@/components/shared/home-theme-preview"
import { latestChangelogEntry } from "@/lib/changelog"
import { components, type ComponentMeta } from "@/lib/registry"
import { displayFont } from "@/lib/fonts"
import { siteConfig } from "@/lib/site-config"
import { templates, templateStoreUrl } from "@/lib/templates"
import { Button } from "@/components/ui/button"
import { HeroThemePicker } from "@/components/shared/home-hero-stage"
import { HomeDataShowcase } from "@/components/shared/home-data-showcase"
import { HomeAgentRun } from "@/components/shared/home-agent-run"
import { AiComponentGrid, HomeAiChat, InstallCards } from "@/components/shared/home-ai-sections"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  AppWindowIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CodeIcon,
  KeyboardIcon,
  LayersIcon,
  LayoutTemplateIcon,
} from "lucide-react"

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
const blocks = components.filter((c) => c.type === "block")
const blockCount = blocks.length
const blockGroups = [
  { title: "App layouts", items: blocks.filter((c) => c.name.endsWith("-shell")) },
  { title: "Pages and sections", items: blocks.filter((c) => !c.name.endsWith("-shell")) },
]

/** Most useful first. How many show depends on the number of blocks, so the columns stay level. */
const componentPicks = [
  {
    title: "Inputs and choices",
    names: [
      "input",
      "select",
      "combobox",
      "date-picker",
      "time-picker",
      "color-picker",
      "checkbox",
      "switch",
      "radio-group",
      "slider",
      "otp-field",
      "number-field",
      "autocomplete",
      "listbox",
    ],
  },
  {
    title: "Layers and focus",
    names: [
      "dialog",
      "drawer",
      "popover",
      "dropdown-menu",
      "tooltip",
      "toast",
      "command",
      "context-menu",
      "alert-dialog",
      "preview-card",
    ],
  },
  {
    title: "Structure and data",
    names: [
      "tabs",
      "accordion",
      "table",
      "data-grid",
      "card",
      "sidebar",
      "navigation-menu",
      "breadcrumb",
      "pagination",
      "scroll-area",
      "menubar",
      "collapsible",
    ],
  },
]
const componentRows = Math.ceil(blocks.length / 2) - 1
const componentGroups = componentPicks.map(({ title, names }, index) => ({
  title,
  items: names
    .slice(0, Math.ceil((componentRows - index) / componentPicks.length) * 2)
    .map((name) => components.find((item) => item.name === name))
    .filter((item) => item !== undefined),
}))

function LibraryList({ title, items }: { title: string; items: ComponentMeta[] }) {
  return (
    <>
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <Link href={`/docs/components/${item.name}`}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </>
  )
}

const aiCardOverrides: Record<string, { preview?: string; description?: string }> = {
  message: {
    preview: "message-tail-bottom",
    description: "Chat bubbles with an optional tail, avatars, actions and a loading state.",
  },
}

const aiCards = ["message", "reasoning", "tool", "trace", "question-prompt", "prompt-input"]
  .map((name) => components.find((item) => item.name === name))
  .filter((item) => item !== undefined)
  .map(({ name, label, description }) => ({ name, label, description, ...aiCardOverrides[name] }))

const homeFaqs = [
  {
    question: "Can my AI coding agent use baseui-cn?",
    answer:
      "Yes. Run npx baseui-cn@latest mcp init and pick Claude Code, Cursor, VS Code or Codex. The MCP server lets the agent search the registry, read the docs and source, and get the right add command for your project. There is also llms.txt and a Markdown version of every page.",
  },
  {
    question: "Do the AI components need the Vercel AI SDK?",
    answer:
      "No. Message, Prompt Input, Reasoning, Tool, Trace and the rest take plain props, and their states follow the AI SDK's names so they plug straight into useChat. Only the AI Chat block depends on the SDK.",
  },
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
      <main
        id="main-content"
        tabIndex={-1}
        className={`home-page lp ${displayFont.variable} flex-1`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData) }}
        />
        <section className="lp-hero-section" aria-labelledby="lp-hero-title">
          <div className="lp-wrap">
            <div className="lp-hero-card">
              <Link href={`/docs/changelog#${latestChangelogEntry.slug}`} className="lp-release">
                <span className="lp-release-dot" aria-hidden="true" />
                {latestChangelogEntry.title}
              </Link>
              <h1 id="lp-hero-title">Base UI components, ready for your agent.</h1>
              <p className="lp-lede">
                {componentCount} React components and {blockCount} blocks on one primitive layer: AI
                chat, agent traces, date and time pickers, a full data grid and the everyday pieces.
                Install them with the CLI, or let your agent add them through the MCP server.
              </p>
              <div className="lp-actions">
                <Button size="xl" render={<Link href="/docs/components/button" />}>
                  Browse components <ArrowRightIcon aria-hidden="true" />
                </Button>
                <Button size="xl" variant="outline" render={<Link href="/docs/mcp" />}>
                  Set up the MCP server
                </Button>
              </div>
              <HomeAgentRun className="lp-hero-run" />
            </div>
            <div className="lp-clients">
              <p>
                Works with <strong>Claude Code</strong>, <strong>Cursor</strong>,{" "}
                <strong>VS Code</strong> and <strong>Codex</strong>
              </p>
              <p>Next.js, Vite, React Router and TanStack Start</p>
            </div>
          </div>
        </section>

        <section id="ai" className="lp-section" aria-labelledby="lp-ai-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-ai-title">The pieces of an AI interface.</h2>
                <p>
                  Streaming messages, reasoning, tool calls and questions back to the user. Every
                  card is the real component, so try them.
                </p>
              </div>
              <Link className="lp-link" href="/docs/components/message">
                Browse {aiCards.length + 4} AI components{" "}
                <ArrowUpRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <AiComponentGrid items={aiCards} />
            <p className="lp-section-note">
              <span>
                Plus Code Block, Message Scroller, Model Selector and Suggestion. All free and open
                source.
              </span>
              <Link className="lp-link" href="/ai">
                See them work in one agent run <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </p>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-chat-title">
          <div className="lp-wrap lp-chat-grid">
            <div>
              <h2 id="lp-chat-title">A whole chat, wired to the AI SDK.</h2>
              <p className="mt-4 text-muted-foreground">
                The AI Chat block puts the components together on the Vercel AI SDK&apos;s{" "}
                <code className="font-mono text-sm">useChat</code>. This one streams scripted
                replies, so it runs without an API key. Point it at your route to use a real model.
              </p>
              <ul>
                <li>Streaming text with copy, rating and regenerate</li>
                <li>Agent traces with commands, errors and sources</li>
                <li>Questions the agent asks, answered inline</li>
                <li>Attachments, model and effort pickers</li>
              </ul>
              <div className="lp-actions">
                <Button variant="outline" render={<Link href="/docs/components/ai-chat" />}>
                  Get the AI Chat block
                </Button>
              </div>
            </div>
            <HomeAiChat />
          </div>
        </section>

        <section id="pickers" className="lp-section" aria-labelledby="lp-data-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-data-title">Pickers and a data grid, done properly.</h2>
                <p>
                  The parts most libraries leave to you: date and time pickers and a full data grid,
                  built on Base UI and ready for real forms and real data.
                </p>
              </div>
              <Link className="lp-link" href="/docs/components/data-grid">
                Explore the Data Grid <ArrowUpRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <HomeDataShowcase />
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-install-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-install-title">Install from your terminal or your agent.</h2>
                <p>
                  The code lands in your repo as plain TypeScript. There is no baseui-cn runtime to
                  depend on.
                </p>
              </div>
              <CreateProjectTrigger />
            </header>
            <InstallCards />
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-showcase-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-showcase-title">And the everyday pieces, finished.</h2>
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

        <section className="lp-section" aria-labelledby="lp-theme-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-theme-title">Theme it with plain CSS variables.</h2>
                <p>
                  26 familiar variables, light and dark considered together. No proprietary names to
                  learn.
                </p>
                <div className="mt-5">
                  <HeroThemePicker />
                </div>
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
                <p>
                  Components and blocks are free and open source. For a complete site or app, there
                  are paid templates too.
                </p>
              </div>
              <Link href="/docs/components/button" className="lp-link">
                Browse all components <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </header>
            <div className="lp-library">
              <div className="lp-library-group">
                <h3>
                  <LayersIcon size={16} aria-hidden="true" /> Components
                  <span>Free</span>
                </h3>
                {componentGroups.map((group) => (
                  <LibraryList key={group.title} {...group} />
                ))}
              </div>
              <div className="lp-library-group">
                <h3>
                  <LayoutTemplateIcon size={16} aria-hidden="true" /> Blocks
                  <span>Free</span>
                </h3>
                {blockGroups.map((group) => (
                  <LibraryList key={group.title} {...group} />
                ))}
              </div>
              <div className="lp-library-group lp-library-templates">
                <h3>
                  <AppWindowIcon size={16} aria-hidden="true" /> Templates
                  <span>Paid, coming soon</span>
                </h3>
                <p>
                  Complete Next.js sites and apps from White Leaf Templates, a separate store. Not
                  on sale yet.
                </p>
                <ul>
                  {templates.map((template) => (
                    <li key={template.slug}>
                      <a
                        href={`${templateStoreUrl}/${template.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {template.name} <span>{template.kind}</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  className="lp-link"
                  href={templateStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit White Leaf Templates <ArrowUpRightIcon size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq-split">
            <div>
              <h2 id="lp-faq-title">Questions</h2>
              <Link className="lp-link mt-5" href="/docs">
                Read the docs <ArrowRightIcon size={15} aria-hidden="true" />
              </Link>
            </div>
            <Accordion defaultValue={[homeFaqs[0].question]}>
              {homeFaqs.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-final-title">
          <div className="lp-wrap">
            <div className="lp-final-card">
              <h2 id="lp-final-title" className="mx-auto max-w-[18ch]">
                Start with one component.
              </h2>
              <p>Try it on its page, then add it with one command, or ask your agent to.</p>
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
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <SetupBuilder />
    </HomeThemeProvider>
  )
}
