import Link from "next/link"
import { CopyButton } from "@/components/shared/copy-button"
import { agentInstall } from "@/lib/agent-install"

export function ForAgents({ name }: { name: string }) {
  const { docsCall, addCall, cli, markdownUrl } = agentInstall(name)
  const rows = [
    { label: "Read the docs", via: "MCP", code: docsCall },
    { label: "Get the install command", via: "MCP", code: addCall },
    { label: "Install without MCP", via: "CLI", code: cli },
    { label: "This page as Markdown", via: "URL", code: markdownUrl },
  ]

  return (
    <div className="my-4 overflow-hidden rounded-[10px] border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-4 py-3 text-sm">
        <p className="text-muted-foreground">What an AI coding tool calls or runs to use this.</p>
        <Link href="/docs/mcp" className="font-medium underline underline-offset-4">
          Set up the MCP server
        </Link>
      </div>
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 py-2 pr-2 pl-4 sm:grid-cols-[13rem_minmax(0,1fr)_auto]"
          >
            <dt className="flex items-center gap-2 text-sm">
              <span className="w-9 shrink-0 font-mono text-xs text-muted-foreground">
                {row.via}
              </span>
              {row.label}
            </dt>
            <dd className="col-start-1 min-w-0 pl-11 sm:col-start-2 sm:pl-0">
              <code className="block font-mono text-[13px]/5 wrap-anywhere text-foreground">
                {row.code}
              </code>
            </dd>
            <dd className="col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1">
              <CopyButton text={row.code} label={`Copy: ${row.label}`} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
