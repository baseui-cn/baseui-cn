import { siteConfig } from "@/lib/site-config"

/** The MCP calls and commands an AI coding tool uses to read and install an item. */
export function agentInstall(name: string) {
  return {
    docsCall: `get_component_docs({ "name": "${name}" })`,
    addCall: `get_add_command({ "names": ["${name}"] })`,
    cli: `npx baseui-cn@latest add ${name} --yes`,
    shadcn: `npx shadcn@latest add ${siteConfig.url}/r/${name}.json`,
    markdownUrl: `${siteConfig.url}/docs/components/${name}.md`,
  }
}

export function agentInstallMarkdown(name: string) {
  const { docsCall, addCall, cli, shadcn } = agentInstall(name)
  return [
    `- MCP: call \`${docsCall}\` for this page, then \`${addCall}\` for the install command. Setup: ${siteConfig.url}/docs/mcp`,
    `- CLI: \`${cli}\``,
    `- shadcn CLI: \`${shadcn}\``,
  ].join("\n")
}
