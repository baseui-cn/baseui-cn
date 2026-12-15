import path from "path"
import { readFileSync } from "fs"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { z } from "zod"
import type { RegistryListEntry } from "../utils/registry"
import {
  addCommands,
  docsUrl,
  fetchDocsMarkdown,
  getItem,
  listItems,
  readProjectState,
  searchItems,
  splitKnownNames,
  suggestionsFor,
} from "./catalog"

const INSTRUCTIONS = `baseui-cn is a registry of React components and blocks built on Base UI and Tailwind CSS. Components are copied into the user's app as editable source files.

Use these tools when the user wants UI built with baseui-cn or Base UI:
1. search_components or list_components to find what exists.
2. view_components to read the source, dependencies and install path.
3. get_component_docs for usage examples and the API notes.
4. get_add_command for the exact command to run in the user's project, then run it.

Prefer baseui-cn components over writing new primitives. Import them from the installed path (usually @/components/ui/<name>). Overlays (Dialog, Drawer, Popover, Select, Combobox, Toast) are all Base UI, so they nest without extra portal or focus workarounds.`

function packageVersion() {
  try {
    const pkg = JSON.parse(readFileSync(path.resolve(__dirname, "../package.json"), "utf8"))
    return String(pkg.version)
  } catch {
    return "0.0.0"
  }
}

function text(value: string) {
  return { content: [{ type: "text" as const, text: value }] }
}

function errorText(value: string) {
  return { ...text(value), isError: true }
}

function formatList(items: RegistryListEntry[]) {
  return items
    .map((item) => {
      const tags = item.tags?.length ? ` [${item.tags.join(", ")}]` : ""
      return `- ${item.name} (${item.type}): ${item.description}${tags}`
    })
    .join("\n")
}

async function missingNote(missing: string[]) {
  if (!missing.length) return ""
  const lines = await Promise.all(
    missing.map(async (name) => {
      const close = await suggestionsFor(name)
      return close.length
        ? `- "${name}" is not in the registry. Did you mean: ${close.join(", ")}?`
        : `- "${name}" is not in the registry.`
    })
  )
  return `Not found:\n${lines.join("\n")}`
}

export function createMcpServer() {
  const server = new McpServer(
    { name: "baseui-cn", version: packageVersion() },
    { instructions: INSTRUCTIONS }
  )

  const readOnly = { readOnlyHint: true, openWorldHint: true }

  server.registerTool(
    "list_components",
    {
      title: "List baseui-cn components",
      description:
        "List every baseui-cn component and block with its description and tags. Filter by type or tag (for example form, overlay, navigation, auth).",
      inputSchema: {
        type: z.enum(["component", "block"]).optional().describe("Only components or only blocks"),
        tag: z.string().optional().describe("Only items with this tag, such as form or overlay"),
      },
      annotations: readOnly,
    },
    async ({ type, tag }) => {
      const items = await listItems({ type, tag })
      if (!items.length) return text("No items match that filter.")
      return text(`${items.length} items:\n${formatList(items)}`)
    }
  )

  server.registerTool(
    "search_components",
    {
      title: "Search baseui-cn components",
      description:
        'Search components and blocks by name, tag or description, for example "date", "modal", "sidebar" or "login form".',
      inputSchema: {
        query: z.string().min(1).describe("What to look for"),
        limit: z.number().int().min(1).max(50).optional().describe("Most results to return (10)"),
      },
      annotations: readOnly,
    },
    async ({ query, limit }) => {
      const items = await searchItems(query, limit ?? 10)
      if (!items.length) {
        return text(`Nothing matches "${query}". Call list_components to see everything.`)
      }
      return text(formatList(items))
    }
  )

  server.registerTool(
    "view_components",
    {
      title: "View baseui-cn components",
      description:
        "Show the source code, npm dependencies, registry dependencies and install path of one or more components or blocks.",
      inputSchema: {
        names: z
          .array(z.string())
          .min(1)
          .max(10)
          .describe('Item names, such as ["drawer", "select"]'),
        includeSource: z
          .boolean()
          .optional()
          .describe("Include the full source files (default true)"),
      },
      annotations: readOnly,
    },
    async ({ names, includeSource }) => {
      const { found, missing } = await splitKnownNames(names)
      const sections: string[] = []

      for (const name of found) {
        const item = await getItem(name)
        const details = [
          `Type: ${item.type}`,
          item.installedPath ? `Installs to: ${item.installedPath}` : "",
          item.exportName ? `Main export: ${item.exportName}` : "",
          `npm dependencies: ${item.dependencies.required.join(", ") || "none"}`,
          item.dependencies.peer.length
            ? `Peer dependencies: ${item.dependencies.peer.join(", ")}`
            : "",
          `Registry dependencies: ${item.registryDependencies.join(", ") || "none"}`,
          `Docs: ${docsUrl(item.name)}`,
        ].filter(Boolean)
        const lines = [
          `## ${item.label ?? item.name} (${item.name})`,
          item.description,
          "",
          ...details,
        ]

        if (includeSource !== false) {
          for (const file of item.files) {
            lines.push("", `### ${file.path}`, "```tsx", file.content.trimEnd(), "```")
          }
        }
        sections.push(lines.join("\n"))
      }

      const note = await missingNote(missing)
      if (note) sections.push(note)
      const body = sections.join("\n\n")
      return found.length ? text(body) : errorText(body)
    }
  )

  server.registerTool(
    "get_component_docs",
    {
      title: "Get baseui-cn component docs",
      description:
        "Get the documentation page for a component or block as Markdown, with usage and example code for each demo.",
      inputSchema: {
        name: z.string().min(1).describe('Item name, such as "combobox"'),
      },
      annotations: readOnly,
    },
    async ({ name }) => {
      const { found, missing } = await splitKnownNames([name])
      if (!found.length) return errorText(await missingNote(missing))
      const markdown = await fetchDocsMarkdown(found[0]!)
      if (!markdown) {
        return errorText(
          `Could not reach ${docsUrl(found[0]!)}.md. Use view_components for the source, or open the docs page.`
        )
      }
      return text(markdown)
    }
  )

  server.registerTool(
    "get_add_command",
    {
      title: "Get the baseui-cn add command",
      description:
        "Get the command that installs components or blocks into the current project, using its package manager. Run it in the project root.",
      inputSchema: {
        names: z.array(z.string()).min(1).describe("Item names to install"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ names }) => {
      const { found, missing } = await splitKnownNames(names)
      if (!found.length) return errorText(await missingNote(missing))

      const project = await readProjectState()
      const commands = addCommands(found, project)
      const lines: string[] = []

      if (project.hasBaseuiConfig) {
        lines.push("Run in the project root:", "", commands.add)
      } else if (project.hasShadcnConfig) {
        lines.push(
          "This project uses the shadcn CLI (components.json). Either run the shadcn CLI with the baseui-cn registry URLs:",
          "",
          commands.shadcn,
          "",
          "or set up baseui-cn first and use its CLI:",
          "",
          commands.init,
          commands.add
        )
      } else {
        lines.push(
          "baseui-cn is not set up in this directory yet. Run in the project root:",
          "",
          commands.init,
          commands.add
        )
      }

      lines.push(
        "",
        "Registry dependencies and npm packages are installed with them. Existing files are kept unless you pass --overwrite."
      )
      const note = await missingNote(missing)
      if (note) lines.push("", note)
      return text(lines.join("\n"))
    }
  )

  return server
}

export async function startMcpServer() {
  const server = createMcpServer()
  await server.connect(new StdioServerTransport())
}
