import path from "path"
import fs from "fs-extra"
import chalk from "chalk"
import prompts from "prompts"
import { promptOptions } from "../utils/project"

export const mcpClients = ["claude", "cursor", "vscode", "codex"] as const
export type McpClient = (typeof mcpClients)[number]

const SERVER_NAME = "baseui-cn"
const SERVER_COMMAND = "npx"
const SERVER_ARGS = ["-y", "baseui-cn@latest", "mcp"]

const clientLabels: Record<McpClient, string> = {
  claude: "Claude Code (.mcp.json)",
  cursor: "Cursor (.cursor/mcp.json)",
  vscode: "VS Code (.vscode/mcp.json)",
  codex: "Codex (~/.codex/config.toml)",
}

export async function mcp() {
  // Loaded on demand so other commands don't pay for the MCP SDK.
  const { startMcpServer } = await import("../mcp/server.js")
  await startMcpServer()
}

/** Writes or merges the baseui-cn server into a client's project config. Returns the file path. */
export async function writeMcpConfig(client: Exclude<McpClient, "codex">, cwd = process.cwd()) {
  const file =
    client === "claude"
      ? path.join(cwd, ".mcp.json")
      : client === "cursor"
        ? path.join(cwd, ".cursor", "mcp.json")
        : path.join(cwd, ".vscode", "mcp.json")
  const key = client === "vscode" ? "servers" : "mcpServers"
  const entry =
    client === "vscode"
      ? { type: "stdio", command: SERVER_COMMAND, args: SERVER_ARGS }
      : { command: SERVER_COMMAND, args: SERVER_ARGS }

  let config: Record<string, unknown> = {}
  if (await fs.pathExists(file)) {
    try {
      config = await fs.readJson(file)
    } catch {
      throw new Error(`${path.relative(cwd, file)} is not valid JSON. Fix it and run this again.`)
    }
  }
  const servers = (config[key] as Record<string, unknown> | undefined) ?? {}
  config[key] = { ...servers, [SERVER_NAME]: entry }

  await fs.outputJson(file, config, { spaces: 2 })
  return file
}

export function codexSnippet() {
  return [
    `[mcp_servers.${SERVER_NAME}]`,
    `command = "${SERVER_COMMAND}"`,
    `args = [${SERVER_ARGS.map((arg) => `"${arg}"`).join(", ")}]`,
  ].join("\n")
}

export async function mcpInit(options: { client?: string }) {
  let client = options.client?.toLowerCase() as McpClient | undefined

  if (client && !mcpClients.includes(client)) {
    throw new Error(`Unknown client "${options.client}". Use one of: ${mcpClients.join(", ")}.`)
  }

  if (!client) {
    if (!process.stdin.isTTY) {
      throw new Error(`Pass --client with one of: ${mcpClients.join(", ")}.`)
    }
    const answer = await prompts(
      {
        type: "select",
        name: "client",
        message: "Which AI tool should use the baseui-cn MCP server?",
        choices: mcpClients.map((value) => ({ title: clientLabels[value], value })),
      },
      promptOptions
    )
    client = answer.client as McpClient
  }

  console.log()
  if (client === "codex") {
    console.log("Add this to ~/.codex/config.toml:")
    console.log()
    console.log(chalk.cyan(codexSnippet()))
    console.log()
    return
  }

  const file = await writeMcpConfig(client)
  console.log(
    chalk.green("✓") + ` Added the baseui-cn MCP server to ${path.relative(process.cwd(), file)}`
  )
  console.log(chalk.dim("  Restart or reload your AI tool to pick it up."))
  console.log()
}
