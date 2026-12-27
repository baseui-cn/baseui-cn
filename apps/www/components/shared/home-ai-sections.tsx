"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRightIcon } from "lucide-react"
import { aiPreviewMap } from "@/components/previews/ai-previews"
import { CopyButton } from "@/components/shared/copy-button"
import { AiChatBlock } from "@/components/ui/ai-chat"

export interface AiCard {
  name: string
  label: string
  description: string
  /** Preview to show instead of the component's default one. */
  preview?: string
}

/** Live previews of the AI components, each linking to its page. */
export function AiComponentGrid({ items }: { items: AiCard[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const Preview = aiPreviewMap[item.preview ?? item.name]
        return (
          <li
            className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-background"
            key={item.name}
          >
            <div className="lp-ai-card-stage relative flex h-[300px] items-start justify-center overflow-hidden p-5">
              {Preview ? <Preview /> : null}
            </div>
            <div className="flex items-start justify-between gap-4 border-t border-border p-4">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">
                  <Link
                    className="underline-offset-4 hover:underline"
                    href={`/docs/components/${item.name}`}
                  >
                    {item.label}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <ArrowUpRightIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function HomeAiChat() {
  return <AiChatBlock className="h-[600px] max-w-none" />
}

const installs = [
  {
    title: "CLI",
    text: "One command copies the source into your project.",
    command: "npx baseui-cn@latest add message prompt-input",
    href: "/docs/installation",
    link: "Installation",
  },
  {
    title: "MCP server",
    text: "Claude Code, Cursor, VS Code and Codex search and install for you.",
    command: "npx baseui-cn@latest mcp init",
    href: "/docs/mcp",
    link: "MCP setup",
  },
  {
    title: "llms.txt and Markdown",
    text: "Every page as Markdown, plus rules that keep agents on Base UI.",
    command: "https://baseui-cn.com/llms.txt",
    href: "/docs/llms",
    link: "LLM usage",
  },
]

export function InstallCards() {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {installs.map((item) => (
        <li
          className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-background p-5"
          key={item.title}
        >
          <div>
            <h3 className="text-sm font-semibold">{item.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
          </div>
          <div className="mt-auto flex min-w-0 items-center gap-1 rounded-lg border border-border bg-muted/50 py-1 ps-3 pe-1">
            <code className="min-w-0 flex-1 truncate font-mono text-xs">{item.command}</code>
            <CopyButton size="icon-xs" text={item.command} />
          </div>
          <Link className="lp-link self-start" href={item.href}>
            {item.link} <ArrowUpRightIcon size={14} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
