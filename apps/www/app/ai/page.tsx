import type { Metadata } from "next"
import "@/styles/landing.css"
import "@/styles/landing-v3.css"
import "@/styles/landing-ai.css"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { AiShowroom } from "@/components/shared/ai-showroom"
import { InstallCards } from "@/components/shared/home-ai-sections"
import { SiteFooter } from "@/components/shared/site-footer"
import { SiteHeader } from "@/components/shared/site-header"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/ui/code-block"
import { displayFont } from "@/lib/fonts"
import { getGitHubStars } from "@/lib/github"
import { getComponent } from "@/lib/registry"
import { siteConfig } from "@/lib/site-config"

const title = "AI Components for React - Agent UI on Base UI"
const description =
  "Watch one agent run built from React AI components: messages, reasoning, tool calls, traces, questions and a prompt input. Built on Base UI and Tailwind CSS, free to copy."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${siteConfig.url}/ai` },
  openGraph: {
    title,
    description,
    url: `${siteConfig.url}/ai`,
    images: ["/baseui-cn-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/baseui-cn-og.png"],
  },
}

/** In the order they appear in the run. */
const roles: Record<string, string> = {
  "message-scroller": "Follows the newest line until you scroll up",
  message: "The request, the answer and its actions",
  reasoning: "Open while it thinks, then folded away",
  tool: "One call with its input, output and state",
  trace: "The files it read and the commands it ran",
  "question-prompt": "Stops the run to ask you",
  "code-block": "The change, as a diff you can copy",
  suggestion: "Follow-ups to send in one click",
  "prompt-input": "Text, files, send and stop",
  "model-selector": "Picks the model for the next message",
}

const parts = Object.entries(roles).map(([name, role]) => ({
  name,
  role,
  label: getComponent(name)?.label ?? name,
}))

const wiring = `const { messages, sendMessage, status, stop } = useChat()

// For each message in messages
{message.parts.map((part, index) => {
  switch (part.type) {
    case "text":
      return <MessageContent key={index}>{part.text}</MessageContent>
    case "reasoning":
      return (
        <Reasoning key={index} isStreaming={part.state === "streaming"}>
          <ReasoningTrigger />
          <ReasoningContent>{part.text}</ReasoningContent>
        </Reasoning>
      )
    case "tool-search_logs":
      return (
        <Tool key={index}>
          <ToolHeader name="search_logs" state={part.state} />
        </Tool>
      )
  }
})}

<PromptInput
  status={status}
  onStop={stop}
  onSubmit={({ text }) => sendMessage({ text })}
>
  <PromptInputTextarea />
  <PromptInputSubmit />
</PromptInput>`

export default async function AiPage() {
  const stars = await getGitHubStars()

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader stars={stars} />
      <main id="main-content" tabIndex={-1} className={`lp ${displayFont.variable} flex-1`}>
        <section className="lp-showroom" aria-labelledby="lp-showroom-title">
          <header className="lp-showroom-head">
            <h1 id="lp-showroom-title">One agent run, {parts.length} components.</h1>
            <p className="lp-lede">
              An agent finds a checkout bug, asks you a question and fixes it. Point at any part, or
              tap it, to see which component it is and open its docs.
            </p>
          </header>
          <AiShowroom parts={parts} />
        </section>

        <section className="lp-section" aria-labelledby="lp-wiring-title">
          <div className="lp-wrap lp-chat-grid">
            <div>
              <h2 id="lp-wiring-title">Your model goes here.</h2>
              <p className="mt-4 text-muted-foreground">
                The run above is scripted. In your app, each part of an AI SDK message maps to one
                component, and the states already share the SDK&apos;s names.
              </p>
              <ul>
                <li>The components take plain props, so any backend works</li>
                <li>Only the AI Chat block depends on the AI SDK</li>
                <li>The code is copied into your project, so you can change all of it</li>
              </ul>
              <div className="lp-actions">
                <Button render={<Link href="/docs/components/ai-chat" />}>
                  Get the AI Chat block <ArrowRightIcon aria-hidden="true" />
                </Button>
              </div>
            </div>
            <CodeBlock code={wiring} filename="app/chat.tsx" />
          </div>
        </section>

        <section className="lp-section" aria-labelledby="lp-install-title">
          <div className="lp-wrap">
            <header className="lp-heading">
              <div>
                <h2 id="lp-install-title">Add them yourself, or ask your agent to.</h2>
              </div>
            </header>
            <InstallCards />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
