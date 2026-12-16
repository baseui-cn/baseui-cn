/*! @license MIT | baseui-cn/code-block | https://baseui-cn.com */
"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, FileCodeIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "children"> {
  code: string
  /** Shown in the header, for example `tsx` or `bash`. `diff` colors added and removed lines. */
  language?: string
  /** File name shown in the header. */
  filename?: string
  showLineNumbers?: boolean
  /** Hide the copy button. */
  hideCopy?: boolean
  /** Extra controls in the header, before the copy button. */
  actions?: React.ReactNode
  /**
   * Render the highlighted code yourself, for example with Shiki or Prism.
   * Receives the code and returns the contents of `<code>`.
   */
  renderCode?: (code: string) => React.ReactNode
}

/**
 * A code block for generated code, with a header, copy button and optional
 * line numbers. It has no syntax highlighter, so plug in your own with `renderCode`.
 */
export function CodeBlock({
  className,
  code,
  language,
  filename,
  showLineNumbers = false,
  hideCopy = false,
  actions,
  renderCode,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const timeout = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timeout.current), [])
  const lines = code.replace(/\n$/, "").split("\n")
  const isDiff = language === "diff"
  const hasHeader = Boolean(filename || language || actions || !hideCopy)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      return
    }
    setCopied(true)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <figure
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-muted/40 text-foreground",
        className
      )}
      data-language={language}
      data-bcn="code-block"
      data-slot="code-block"
      {...props}
    >
      {hasHeader ? (
        <figcaption className="flex h-10 items-center gap-2 border-b border-border ps-3 pe-1.5 text-xs/4 text-muted-foreground">
          {filename ? (
            <>
              <FileCodeIcon aria-hidden className="size-4 shrink-0" />
              <span className="min-w-0 truncate font-mono text-foreground">{filename}</span>
            </>
          ) : null}
          {language ? (
            <span className={cn("font-mono", filename && "ms-1 opacity-70")}>{language}</span>
          ) : null}
          <span className="ms-auto flex items-center gap-1">
            {actions}
            {hideCopy ? null : (
              <Button
                aria-label={copied ? "Copied" : "Copy code"}
                className="text-muted-foreground"
                onClick={copy}
                size="icon-xs"
                variant="ghost"
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
              </Button>
            )}
          </span>
        </figcaption>
      ) : null}
      <pre
        className="overflow-x-auto py-3 font-mono text-[0.8125rem]/5.5"
        data-bcn="code-block"
        data-slot="code-block-pre"
        tabIndex={0}
      >
        {renderCode ? (
          <code className="block px-4">{renderCode(code)}</code>
        ) : (
          <code className="grid min-w-max">
            {lines.map((line, index) => {
              const kind = isDiff
                ? line.startsWith("+")
                  ? "added"
                  : line.startsWith("-")
                    ? "removed"
                    : undefined
                : undefined
              return (
                <span
                  className={cn(
                    "flex px-4",
                    kind === "added" && "bg-success/10 text-success",
                    kind === "removed" && "bg-destructive/10 text-destructive"
                  )}
                  data-line={kind}
                  key={index}
                >
                  {showLineNumbers ? (
                    <span
                      aria-hidden
                      className="me-4 inline-block w-6 shrink-0 text-end text-muted-foreground/70 select-none"
                    >
                      {index + 1}
                    </span>
                  ) : null}
                  <span className="whitespace-pre">{line || " "}</span>
                </span>
              )
            })}
          </code>
        )}
      </pre>
    </figure>
  )
}
