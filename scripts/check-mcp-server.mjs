// Drives the built CLI's MCP server over stdio with the official MCP client.
// fetch is stubbed: the registry comes from the CLI's bundled copy, docs from a fixture,
// and a fake Pro registry at https://pro.test answers only with the fixture token.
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
  `const PRO_TOKEN = "bcnp_${"a".repeat(43)}"
const proJson = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })
global.fetch = async (url, init = {}) => {
  const pro = String(url).match(/^https:\\/\\/pro\\.test(\\/.*)$/)
  if (pro) {
    if (pro[1] === "/registry/index.json") {
      return proJson({ components: [{ name: "onboarding-checklist", type: "block", description: "Setup steps with progress.", tags: ["block", "onboarding"] }] })
    }
    if (init.headers?.authorization !== "Bearer " + PRO_TOKEN) {
      return proJson({ error: "missing", message: "Pro token needed." }, 401)
    }
    if (pro[1] === "/registry/onboarding-checklist.json") {
      return proJson({ name: "onboarding-checklist", type: "block", label: "Onboarding Checklist", description: "Setup steps with progress.", version: "0.1.0", pro: true, installedPath: "components/ui/onboarding-checklist.tsx", files: [{ path: "onboarding-checklist.tsx", type: "block", content: "export function OnboardingChecklist() {}\\n" }], dependencies: { required: ["lucide-react"], peer: [] }, registryDependencies: ["utils", "card"] })
    }
    return proJson({ error: "not_found" }, 404)
  }
  const match = String(url).match(/\\/docs\\/components\\/([a-z0-9-]+)\\.md$/)
  if (match) return new Response("# Docs for " + match[1] + "\\n", { status: 200 })
  throw new Error("offline")
}\n`
)

const PRO_TOKEN = `bcnp_${"a".repeat(43)}`
const isolatedEnv = {
  PATH: process.env.PATH ?? "",
  HOME: tmp,
  BASEUI_CN_CONFIG_DIR: path.join(tmp, "config"),
}

async function connect(cwd, env = isolatedEnv) {
  const client = new Client({ name: "baseui-cn-check", version: "0.0.0" })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["--require", stub, bin, "mcp"],
      cwd,
      env,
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

const proEnv = { ...isolatedEnv, BASEUI_CN_PRO_REGISTRY_URL: "https://pro.test" }
const proClient = await connect(project, proEnv)
const proTokenClient = await connect(project, { ...proEnv, BASEUI_CN_PRO_TOKEN: PRO_TOKEN })

test.after(async () => {
  await client.close()
  await proClient.close()
  await proTokenClient.close()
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

test("Pro items are listed and searchable with an @pro/ prefix", async () => {
  const list = textOf(
    await proClient.callTool({ name: "list_components", arguments: { tag: "pro" } })
  )
  assert.match(list, /^1 items:\n- @pro\/onboarding-checklist \(block, Pro\)/)
  const search = textOf(
    await proClient.callTool({ name: "search_components", arguments: { query: "onboarding" } })
  )
  assert.match(search.split("\n")[0], /^- @pro\/onboarding-checklist/)
  const offline = textOf(await client.callTool({ name: "list_components", arguments: {} }))
  assert.doesNotMatch(offline, /@pro\//)
})

test("viewing a Pro item needs a token", async () => {
  const denied = await proClient.callTool({
    name: "view_components",
    arguments: { names: ["@pro/onboarding-checklist"] },
  })
  assert.equal(denied.isError, true)
  assert.match(textOf(denied), /is a baseui-cn Pro item\. Run npx baseui-cn login/)

  const wrongClient = await connect(project, { ...proEnv, BASEUI_CN_PRO_TOKEN: "bcnp_wrong" })
  const wrong = await wrongClient.callTool({
    name: "view_components",
    arguments: { names: ["@pro/onboarding-checklist"] },
  })
  await wrongClient.close()
  assert.equal(wrong.isError, true)
  assert.match(textOf(wrong), /Pro token needed/)

  const allowed = await proTokenClient.callTool({
    name: "view_components",
    arguments: { names: ["@baseui-cn-pro/onboarding-checklist", "button"] },
  })
  const text = textOf(allowed)
  assert.equal(allowed.isError, undefined)
  assert.match(text, /## Onboarding Checklist \(@pro\/onboarding-checklist\)/)
  assert.match(text, /export function OnboardingChecklist/)
  assert.match(text, /Registry dependencies: utils, card/)
  assert.match(text, /## Button \(button\)/)
})

test("Pro add command explains login when no token is set", async () => {
  const noToken = textOf(
    await proClient.callTool({
      name: "get_add_command",
      arguments: { names: ["@pro/onboarding-checklist", "card"] },
    })
  )
  assert.match(noToken, /no Pro token is set up/)
  assert.match(noToken, /pnpm dlx baseui-cn@latest login/)
  assert.match(noToken, /add @pro\/onboarding-checklist card --yes/)

  const withToken = textOf(
    await proTokenClient.callTool({
      name: "get_add_command",
      arguments: { names: ["@pro/onboarding-checklist"] },
    })
  )
  assert.doesNotMatch(withToken, /login/)
  assert.doesNotMatch(withToken, new RegExp(PRO_TOKEN))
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
