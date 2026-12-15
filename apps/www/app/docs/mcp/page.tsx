import { CodeBlock } from "@/components/docs/code-block"
import { PackageManagerTabs } from "@/components/docs/package-manager-tabs"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "MCP Server",
  description:
    "Let Claude Code, Cursor, VS Code and Codex search, read and install baseui-cn components through the Model Context Protocol.",
}

const code = "font-mono text-sm bg-muted px-1.5 py-0.5 rounded"

const tools: [string, string][] = [
  ["list_components", "Every component and block, filtered by type or tag"],
  [
    "search_components",
    "Find items by name, tag or description, such as modal, sheet or login form",
  ],
  ["view_components", "Source code, npm and registry dependencies, and the install path"],
  ["get_component_docs", "The docs page as Markdown, with the code for every demo"],
  ["get_add_command", "The add command for the project, using its package manager"],
]

const clients: { name: string; flag: string; file: string; config: string }[] = [
  {
    name: "Claude Code",
    flag: "claude",
    file: ".mcp.json",
    config: `{
  "mcpServers": {
    "baseui-cn": {
      "command": "npx",
      "args": ["-y", "baseui-cn@latest", "mcp"]
    }
  }
}`,
  },
  {
    name: "Cursor",
    flag: "cursor",
    file: ".cursor/mcp.json",
    config: `{
  "mcpServers": {
    "baseui-cn": {
      "command": "npx",
      "args": ["-y", "baseui-cn@latest", "mcp"]
    }
  }
}`,
  },
  {
    name: "VS Code",
    flag: "vscode",
    file: ".vscode/mcp.json",
    config: `{
  "servers": {
    "baseui-cn": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "baseui-cn@latest", "mcp"]
    }
  }
}`,
  },
  {
    name: "Codex",
    flag: "codex",
    file: "~/.codex/config.toml",
    config: `[mcp_servers.baseui-cn]
command = "npx"
args = ["-y", "baseui-cn@latest", "mcp"]`,
  },
]

export default function MCPPage() {
  return (
    <div className="docs-guide mx-auto w-full max-w-[72ch] flex flex-col gap-10">
      <div className="flex flex-col gap-3 pb-6 border-b border-border">
        <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
          Getting Started
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">MCP Server</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          The baseui-cn CLI includes a{" "}
          <a
            href="https://modelcontextprotocol.io"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            Model Context Protocol
          </a>{" "}
          server. Your AI coding tool can search the registry, read component source and docs, and
          install components with the right command for your project.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold">Quick start</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Run this in your project root and pick your AI tool. It adds the server to that
            tool&apos;s project config, keeping any servers already there.
          </p>
        </div>
        <PackageManagerTabs command="baseui-cn@latest mcp init" />
        <p className="text-sm text-muted-foreground">
          Pass <code className={code}>--client claude</code>, <code className={code}>cursor</code>,{" "}
          <code className={code}>vscode</code> or <code className={code}>codex</code> to skip the
          prompt. Restart or reload the tool afterwards.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">Tools</h2>
        <div className="rounded-lg border border-border divide-y divide-border text-sm">
          {tools.map(([name, desc]) => (
            <div key={name} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4">
              <code className="font-mono text-xs text-foreground sm:w-44 shrink-0 mt-0.5">
                {name}
              </code>
              <span className="text-muted-foreground">{desc}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          The server only reads the registry. Your AI tool runs the add command itself, so you
          approve installs the same way as any other terminal command.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-base font-semibold">Manual setup</h2>
          <p className="text-sm text-muted-foreground mt-1">
            If you prefer to edit the config yourself, add the server to your tool&apos;s file.
          </p>
        </div>
        {clients.map((client) => (
          <div key={client.flag} className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">{client.name}</h3>
            <CodeBlock filename={client.file} code={client.config} />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">Example prompts</h2>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground list-disc pl-5">
          <li>Add a settings drawer with a theme select inside it, using baseui-cn.</li>
          <li>Which baseui-cn components do I need for a sign-up page?</li>
          <li>Build an app layout with the baseui-cn app shell block.</li>
          <li>Show me how the baseui-cn combobox handles async search.</li>
        </ul>
      </div>

      <div className="flex items-center gap-4 pt-2 border-t border-border text-sm">
        <a
          href="/docs/llms"
          className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
        >
          ← LLM Usage
        </a>
        <a
          href="/docs/components/button"
          className="ml-auto flex items-center gap-1.5 font-medium hover:underline underline-offset-4"
        >
          Components →
        </a>
      </div>
    </div>
  )
}
