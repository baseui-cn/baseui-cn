/*! @license MIT | baseui-cn/markdown | https://baseui-cn.com */
"use client"

import * as React from "react"
import { ImageIcon } from "lucide-react"
import { lexer, type Token, type Tokens } from "marked"
import remend from "remend"
import { cn } from "@/lib/utils"
import { CodeBlock } from "@/components/ui/code-block"

export interface MarkdownRenderers {
  /** Highlights fenced code. Passed to `CodeBlock` as `renderCode`. */
  renderCode?: (code: string, language: string | undefined) => React.ReactNode
  /**
   * Renders an image. By default an image is shown as a link, because loading a URL the
   * model wrote can leak the conversation to another site. Check the host before you
   * return an `<img>`.
   */
  renderImage?: (image: { src: string; alt: string; title?: string }) => React.ReactNode
}

export interface MarkdownProps
  extends Omit<React.ComponentProps<"div">, "children">, MarkdownRenderers {
  /** Markdown source. */
  children: string
  /**
   * Set while the text is still arriving. Half-written bold, links, code and tables are
   * completed or held back, so raw markers don't flash on screen.
   */
  isStreaming?: boolean
  /** Heading level used for `#`. Deeper headings follow from it. Defaults to 3. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

interface RenderOptions extends MarkdownRenderers {
  headingLevel: number
}

/* -------------------------------------------------------------------------------------------------
 * Text and URLs
 *
 * Everything becomes a React element, so HTML in the source is shown as text and never run.
 * -----------------------------------------------------------------------------------------------*/

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  trade: "™",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  bull: "•",
  middot: "·",
  deg: "°",
  times: "×",
  plusmn: "±",
  le: "≤",
  ge: "≥",
  ne: "≠",
  larr: "←",
  rarr: "→",
  euro: "€",
  pound: "£",
}

function decodeEntities(text: string) {
  return text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|([a-z]+));/gi, (match, dec, hex, name) => {
    if (name) return Object.hasOwn(entities, name) ? entities[name] : match
    const code = dec ? Number(dec) : parseInt(hex, 16)
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match
  })
}

/** Returns the URL when it is relative or uses an allowed scheme, otherwise undefined. */
function safeUrl(url: string, schemes: RegExp) {
  // Browsers ignore these characters, so "java\nscript:" would still run.
  const clean = url.replace(/[\u0000-\u0020\u007f]/g, "")
  const scheme = /^([^/?#:]*):/.exec(clean)?.[1]
  return scheme === undefined || schemes.test(scheme) ? clean : undefined
}

const linkSchemes = /^(https?|mailto|tel)$/i
const imageSchemes = /^https?$/i

/* -------------------------------------------------------------------------------------------------
 * Inline
 * -----------------------------------------------------------------------------------------------*/

const linkClassName =
  "rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function MarkdownLink({
  href,
  title,
  className,
  children,
}: {
  href: string
  title?: string
  className?: string
  children: React.ReactNode
}) {
  const external = /^(https?:|\/\/)/i.test(href)
  return (
    <a
      className={cn(linkClassName, className)}
      data-bcn="markdown"
      data-slot="markdown-link"
      href={href}
      title={title}
      {...(external ? { rel: "noopener noreferrer", target: "_blank" } : null)}
    >
      {children}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  )
}

function renderInline(tokens: Token[] | undefined, options: RenderOptions): React.ReactNode {
  return tokens?.map((token, index) => (
    <React.Fragment key={index}>
      {renderInlineToken(token as Tokens.Generic, options)}
    </React.Fragment>
  ))
}

function renderInlineToken(token: Tokens.Generic, options: RenderOptions): React.ReactNode {
  switch (token.type) {
    case "strong":
      return <strong className="font-semibold">{renderInline(token.tokens, options)}</strong>
    case "em":
      return <em>{renderInline(token.tokens, options)}</em>
    case "del":
      return <del>{renderInline(token.tokens, options)}</del>
    case "codespan":
      return (
        <code
          className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.8125rem] wrap-break-word"
          data-bcn="markdown"
          data-slot="markdown-code"
        >
          {token.text}
        </code>
      )
    case "br":
      return <br />
    case "checkbox":
      return null
    case "link": {
      // Autolinks are literal. Written links can hold character references.
      const href = safeUrl(token.autolink ? token.href : decodeEntities(token.href), linkSchemes)
      const content = token.autolink ? token.text : renderInline(token.tokens, options)
      if (!href) return content
      return (
        <MarkdownLink href={href} title={token.title ?? undefined}>
          {content}
        </MarkdownLink>
      )
    }
    case "image": {
      const src = safeUrl(decodeEntities(token.href), imageSchemes)
      const alt = decodeEntities(token.text)
      // Blocked, or its URL has not finished streaming.
      if (!src) return alt
      const title = token.title ?? undefined
      if (options.renderImage) return options.renderImage({ src, alt, title })
      return (
        <MarkdownLink
          className="inline-flex max-w-full items-center gap-1.5 align-bottom"
          href={src}
          title={title}
        >
          <ImageIcon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{alt || "Image"}</span>
        </MarkdownLink>
      )
    }
    case "html":
      if (/^<br\s*\/?>$/i.test(token.text)) return <br />
      if (token.text.startsWith("<!--")) return null
      return token.text
    case "escape":
      return token.text
    default:
      if (token.tokens) return renderInline(token.tokens, options)
      return decodeEntities(token.text ?? token.raw)
  }
}

/* -------------------------------------------------------------------------------------------------
 * Blocks
 * -----------------------------------------------------------------------------------------------*/

const headingClassNames = [
  "text-lg/7 font-semibold",
  "text-base/6 font-semibold",
  "text-sm/6 font-semibold",
]

function renderBlocks(tokens: Token[], options: RenderOptions): React.ReactNode {
  return tokens.map((token, index) => (
    <React.Fragment key={index}>{renderBlock(token as Tokens.Generic, options)}</React.Fragment>
  ))
}

function renderListItem(item: Tokens.ListItem, index: number, options: RenderOptions) {
  return (
    <li
      className={cn("min-w-0 ps-1", item.task && "flex list-none items-start gap-2 ps-0")}
      data-bcn="markdown"
      data-slot="markdown-list-item"
      key={index}
    >
      {item.task ? (
        <input
          aria-label={item.checked ? "Done" : "Not done"}
          checked={Boolean(item.checked)}
          className="mt-1.5 size-3.5 shrink-0 accent-primary"
          disabled
          readOnly
          type="checkbox"
        />
      ) : null}
      <div className={cn("flex min-w-0 flex-col", item.loose ? "gap-3" : "gap-1")}>
        {renderBlocks(item.tokens, options)}
      </div>
    </li>
  )
}

function renderBlock(token: Tokens.Generic, options: RenderOptions): React.ReactNode {
  switch (token.type) {
    case "space":
    case "def":
    case "checkbox":
      return null
    case "heading": {
      const level = Math.min(token.depth + options.headingLevel - 1, 6)
      const Heading = `h${level}` as "h1"
      return (
        <Heading
          className={cn("mt-1 first:mt-0", headingClassNames[Math.min(token.depth, 3) - 1])}
          data-bcn="markdown"
          data-slot="markdown-heading"
        >
          {renderInline(token.tokens, options)}
        </Heading>
      )
    }
    case "code": {
      const language = token.lang?.trim().split(/\s+/)[0] || undefined
      const { renderCode } = options
      return (
        <CodeBlock
          code={token.text}
          language={language}
          renderCode={renderCode ? (code) => renderCode(code, language) : undefined}
        />
      )
    }
    case "blockquote":
      return (
        <blockquote
          className="flex flex-col gap-3 border-s-2 border-border ps-4 text-muted-foreground"
          data-bcn="markdown"
          data-slot="markdown-blockquote"
        >
          {renderBlocks(token.tokens ?? [], options)}
        </blockquote>
      )
    case "list": {
      const list = token as Tokens.List
      const className = cn("flex flex-col", list.loose ? "gap-3" : "gap-1")
      const items = list.items.map((item, index) => renderListItem(item, index, options))
      if (list.ordered)
        return (
          <ol
            className={cn(className, "list-decimal ps-6")}
            data-bcn="markdown"
            data-slot="markdown-list"
            start={list.start === "" ? undefined : list.start}
          >
            {items}
          </ol>
        )
      return (
        <ul
          className={cn(
            className,
            list.items.every((item) => item.task) ? "ps-0" : "list-disc ps-5"
          )}
          data-bcn="markdown"
          data-slot="markdown-list"
        >
          {items}
        </ul>
      )
    }
    case "table": {
      const table = token as Tokens.Table
      const align = (index: number) =>
        table.align[index] === "right"
          ? "text-end"
          : table.align[index] === "center"
            ? "text-center"
            : "text-start"
      return (
        <div
          aria-label="Table"
          className="w-full overflow-x-auto rounded-lg border border-border outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          data-bcn="markdown"
          data-slot="markdown-table"
          role="region"
          tabIndex={0}
        >
          <table className="w-full border-collapse text-sm/5">
            <thead className="bg-muted/50">
              <tr>
                {table.header.map((cell, index) => (
                  <th className={cn("px-3 py-2 font-medium", align(index))} key={index} scope="col">
                    {renderInline(cell.tokens, options)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, rowIndex) => (
                <tr className="border-t border-border" key={rowIndex}>
                  {row.map((cell, index) => (
                    <td className={cn("px-3 py-2 align-top", align(index))} key={index}>
                      {renderInline(cell.tokens, options)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    case "hr":
      return (
        <hr className="my-1 border-border" data-bcn="markdown" data-slot="markdown-separator" />
      )
    case "html": {
      const text = token.text.replace(/<!--[\s\S]*?(-->|$)/g, "").trim()
      return text ? (
        <p className="whitespace-pre-wrap" data-bcn="markdown" data-slot="markdown-paragraph">
          {text}
        </p>
      ) : null
    }
    default:
      return (
        <p data-bcn="markdown" data-slot="markdown-paragraph">
          {token.tokens ? renderInline(token.tokens, options) : renderInlineToken(token, options)}
        </p>
      )
  }
}

/** One top-level block. Finished blocks keep the same source, so only the last one re-renders. */
const MarkdownBlock = React.memo(
  function MarkdownBlock({
    token,
    ...options
  }: RenderOptions & {
    token: Token
    /** Reference link targets, which can arrive after the block that uses them. */
    links: string
  }) {
    return renderBlock(token as Tokens.Generic, options)
  },
  (previous, next) =>
    previous.token.type === next.token.type &&
    previous.token.raw === next.token.raw &&
    previous.links === next.links &&
    previous.headingLevel === next.headingLevel &&
    previous.renderCode === next.renderCode &&
    previous.renderImage === next.renderImage
)

/** A table is only a table once its second row arrives. Until then it reads as piped text. */
function isUnfinishedTable(token: Token | undefined) {
  return token?.type === "paragraph" && /^\|[^\n]*(\n[|\s:-]*)?$/.test(token.raw)
}

function parse(source: string, isStreaming: boolean) {
  const tokens = lexer(isStreaming ? remend(source, { linkMode: "text-only" }) : source)
  const blocks = tokens.filter((token) => token.type !== "space" && token.type !== "def")
  if (isStreaming && isUnfinishedTable(blocks.at(-1))) blocks.pop()
  return { blocks, links: JSON.stringify(tokens.links) }
}

/**
 * Renders Markdown from a model as it streams: headings, lists, tasks, tables, quotes, links
 * and fenced code. HTML in the source is shown as text, and unsafe links are dropped.
 */
export function Markdown({
  className,
  children,
  isStreaming = false,
  headingLevel = 3,
  renderCode,
  renderImage,
  ...props
}: MarkdownProps) {
  const { blocks, links } = React.useMemo(
    () => parse(children, isStreaming),
    [children, isStreaming]
  )
  return (
    <div
      className={cn("flex w-full min-w-0 flex-col gap-3 text-sm/6 wrap-break-word", className)}
      data-bcn="markdown"
      data-slot="markdown"
      {...props}
    >
      {blocks.map((token, index) => (
        <MarkdownBlock
          headingLevel={headingLevel}
          key={index}
          links={links}
          renderCode={renderCode}
          renderImage={renderImage}
          token={token}
        />
      ))}
    </div>
  )
}
