// Drives the built CLI's MCP server over stdio with the official MCP client.
// fetch is stubbed: the registry comes from the CLI's bundled copy and docs from a fixture.
import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { createRequire } from "node:module"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const cliDir = path.join(root, "packages/cli")
const bin = path.join(cliDir, "dist/index.js")
const require = createRequire(path.join(cliDir, "package.json"))
const { Client } = require("@modelcontextprotocol/sdk/client/index.js")
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js")

const tmp = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "baseui-mcp-")))
const stub = path.join(tmp, "stub-fetch.cjs")
await fs.writeFile(
  stub,
  `global.fetch = async (url) => {
  const match = String(url).match(/\\/docs\\/components\\/([a-z0-9-]+)\\.md$/)
  if (match) return new Response("# Docs for " + match[1] + "\\n", { status: 200 })
  throw new Error("offline")
}\n`
)

async function connect(cwd) {
  const client = new Client({ name: "baseui-cn-check", version: "0.0.0" })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["--require", stub, bin, "mcp"],
      cwd,
    })
  )
  return client
}

const textOf = (result) => result.content.map((part) => part.text).join("\n")

const project = path.join(tmp, "project")
await fs.mkdir(project)
await fs.writeFile(path.join(project, "package.json"), '{"name":"mcp-fixture","private":true}')
await fs.writeFile(path.join(project, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n")
const client = await connect(project)

test.after(async () => {
  await client.close()
  await fs.rm(tmp, { recursive: true, force: true })
})

test("exposes the tools and server instructions", async () => {
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    "get_add_command",
    "get_component_docs",
    "list_components",
    "search_components",
    "view_components",
  ])
  assert.match(client.getInstructions() ?? "", /Base UI/)
  assert.equal(client.getServerVersion()?.name, "baseui-cn")
})

test("lists components and filters blocks", async () => {
  const index = JSON.parse(await fs.readFile(path.join(cliDir, "registry/index.json"), "utf8"))
  const all = textOf(await client.callTool({ name: "list_components", arguments: {} }))
  assert.match(all, new RegExp(`^${index.components.length} items:`))
  const blocks = textOf(
    await client.callTool({ name: "list_components", arguments: { type: "block" } })
  )
  assert.match(blocks, /- app-shell \(block\)/)
  assert.doesNotMatch(blocks, /- button \(/)
})

test("search ranks the closest name first", async () => {
  const result = textOf(
    await client.callTool({ name: "search_components", arguments: { query: "drawer" } })
  )
  assert.match(result.split("\n")[0], /^- drawer \(component\)/)
  const date = textOf(
    await client.callTool({ name: "search_components", arguments: { query: "date" } })
  )
  assert.match(date, /date-picker/)
  const modal = textOf(
    await client.callTool({ name: "search_components", arguments: { query: "modal" } })
  )
  assert.match(modal, /- dialog \(component\)/)
})

test("view returns source and dependencies, and suggests names for typos", async () => {
  const result = await client.callTool({
    name: "view_components",
    arguments: { names: ["button", "buton"] },
  })
  const text = textOf(result)
  assert.equal(result.isError, undefined)
  assert.match(text, /Installs to: components\/ui\/button\.tsx/)
  assert.match(text, /npm dependencies: @base-ui\/react/)
  assert.match(text, /export const buttonVariants/)
  assert.match(text, /"buton" is not in the registry\. Did you mean: button/)

  const missing = await client.callTool({ name: "view_components", arguments: { names: ["nope"] } })
  assert.equal(missing.isError, true)
})

test("docs come from the site's Markdown page", async () => {
  const result = await client.callTool({
    name: "get_component_docs",
    arguments: { name: "combobox" },
  })
  assert.equal(textOf(result), "# Docs for combobox\n")
})

test("add command uses the project's package manager and set-up state", async () => {
  const fresh = textOf(
    await client.callTool({ name: "get_add_command", arguments: { names: ["Drawer", "select"] } })
  )
  assert.match(fresh, /not set up/)
  assert.match(fresh, /pnpm dlx baseui-cn@latest init --yes/)
  assert.match(fresh, /pnpm dlx baseui-cn@latest add drawer select --yes/)

  await fs.writeFile(path.join(project, "baseui-cn.json"), "{}")
  const ready = textOf(
    await client.callTool({ name: "get_add_command", arguments: { names: ["drawer"] } })
  )
  assert.doesNotMatch(ready, /init/)
  assert.match(ready, /pnpm dlx baseui-cn@latest add drawer --yes/)
})

test("mcp init writes and merges client configs", async () => {
  const dir = path.join(tmp, "init")
  await fs.mkdir(path.join(dir, ".cursor"), { recursive: true })
  await fs.writeFile(
    path.join(dir, ".cursor/mcp.json"),
    JSON.stringify({ mcpServers: { other: { command: "other" } } })
  )
  for (const client of ["claude", "cursor", "vscode"]) {
    execFileSync(process.execPath, [bin, "mcp", "init", "--client", client], { cwd: dir })
  }
  const server = { command: "npx", args: ["-y", "baseui-cn@latest", "mcp"] }
  const read = async (file) => JSON.parse(await fs.readFile(path.join(dir, file), "utf8"))
  assert.deepEqual(await read(".mcp.json"), { mcpServers: { "baseui-cn": server } })
  assert.deepEqual(await read(".cursor/mcp.json"), {
    mcpServers: { other: { command: "other" }, "baseui-cn": server },
  })
  assert.deepEqual(await read(".vscode/mcp.json"), {
    servers: { "baseui-cn": { type: "stdio", ...server } },
  })

  const codex = execFileSync(process.execPath, [bin, "mcp", "init", "--client", "codex"], {
    cwd: dir,
    encoding: "utf8",
  })
  assert.match(codex, /\[mcp_servers\.baseui-cn\]/)
})
