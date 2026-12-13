"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { trackCopyCode, trackExternalLink } from "@/lib/events"

type DocsActionsMenuProps = {
  title: string
  markdown?: string
  pageUrl: string
}

type ActionState = "idle" | "copied"

const AI_TARGETS = {
  chatgpt: { label: "Open in ChatGPT", url: "https://chatgpt.com/" },
  claude: { label: "Open in Claude", url: "https://claude.ai/new" },
  v0: { label: "Open in v0", url: "https://v0.app/chat" },
} as const

function buildAIUrl(baseUrl: string, title: string, pageUrl: string, markdownUrl: string) {
  const prompt = [
    `I'm looking at the baseui-cn ${title} documentation: ${pageUrl}`,
    `Read the Markdown version at ${markdownUrl}.`,
    "Help me understand how to use it. Be ready to explain concepts, give examples, or help debug based on it.",
  ].join("\n")

  return `${baseUrl}?q=${encodeURIComponent(prompt)}`
}

export function DocsActionsMenu({ title, markdown, pageUrl }: DocsActionsMenuProps) {
  const [state, setState] = React.useState<ActionState>("idle")
  const timeoutRef = React.useRef<number | null>(null)
  const markdownUrl = `${pageUrl}.md`

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const handleCopyMarkdown = React.useCallback(async () => {
    if (!markdown) return
    await navigator.clipboard.writeText(markdown)
    trackCopyCode("code_block")
    setState("copied")

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = window.setTimeout(() => {
      setState("idle")
      timeoutRef.current = null
    }, 2200)
  }, [markdown])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-live="polite"
            className={cn(
              "group hidden h-9 min-w-[11rem] justify-center gap-2 px-3 transition-[background-color,border-color,color,box-shadow,transform] sm:inline-flex",
              state === "copied" &&
                "border-success/30 bg-success/8 text-success hover:bg-success/10"
            )}
            size="sm"
            title="Markdown and AI actions"
            variant="outline"
          >
            <span
              className={cn(
                "inline-flex transition-transform duration-200 group-hover:scale-105",
                state === "copied" && "text-success"
              )}
            >
              {state === "copied" ? (
                <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8l3.5 3.5 6.5-7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg className="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect
                    x="5"
                    y="5"
                    width="8"
                    height="8"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M3 11V3h8"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span>{state === "copied" ? "Markdown Copied" : "Markdown & AI"}</span>
            <svg
              className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[popup-open]:rotate-180"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6l4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        }
      />

      <DropdownMenuContent align="end" className="w-64 min-w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Markdown actions</DropdownMenuLabel>
          <DropdownMenuItem disabled={!markdown} onClick={handleCopyMarkdown}>
            Copy as Markdown
          </DropdownMenuItem>
          <DropdownMenuItem
            render={
              <a href={new URL(markdownUrl).pathname} target="_blank" rel="noopener noreferrer" />
            }
          >
            View as Markdown
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuLabel>Open with AI</DropdownMenuLabel>
          {(Object.keys(AI_TARGETS) as Array<keyof typeof AI_TARGETS>).map((key) => {
            const target = AI_TARGETS[key]
            const href = buildAIUrl(target.url, title, pageUrl, markdownUrl)

            return (
              <DropdownMenuItem
                key={key}
                render={<a href={href} target="_blank" rel="noopener noreferrer" />}
                onClick={() => trackExternalLink(target.url)}
              >
                {target.label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
