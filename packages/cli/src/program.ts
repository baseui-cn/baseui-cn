import { Command } from "commander"
import { init } from "./commands/init"
import { add } from "./commands/add"
import { list } from "./commands/list"
import { update } from "./commands/update"
import { create } from "./commands/create"
import { mcp, mcpInit } from "./commands/mcp"
import { login, logout } from "./commands/login"
import { inProject } from "./utils/project"

export function createProgram(
  overrides: Partial<{
    init: typeof init
    create: typeof create
    add: typeof add
    list: typeof list
    update: typeof update
    mcp: typeof mcp
    mcpInit: typeof mcpInit
    login: typeof login
    logout: typeof logout
  }> = {}
) {
  const actions = {
    init,
    create,
    add,
    list,
    update,
    mcp,
    mcpInit,
    login,
    logout,
    ...overrides,
  }
  const program = new Command()

  program
    .name("baseui-cn")
    .description("Add Base UI components to your React app - one command at a time.")

  program
    .command("init")
    .description(
      "Initialize baseui-cn in your project. Sets up Tailwind, CSS variables, and utils."
    )
    .option("-y, --yes", "Skip confirmation prompts and use defaults", false)
    .option("-d, --defaults", "Use default configuration", false)
    .option("--css <path>", "Stylesheet file to update with theme variables")
    .option("--skip-tailwind", "Skip Tailwind CSS configuration", false)
    .option("--workspace <path>", "Target an application workspace relative to its root")
    .option("--customize", "Choose component, utility, RSC and stylesheet settings")
    .option(
      "--color <preset>",
      "Set theme color: cyan, iris, blue, violet, emerald, orange, rose, neutral, or a hex such as 0e7490"
    )
    .option(
      "--body-font <preset>",
      "Body font: system, inter, geist, manrope or roboto (preserves existing if omitted)"
    )
    .option(
      "--heading-font <preset>",
      "Heading font: system, inter, geist, manrope, montserrat, poppins or space-grotesk (preserves existing if omitted)"
    )
    .option("--radius <preset>", "Set radius: sm (Sharp), md (Medium), lg (Rounded), xl (Extra)")
    .action((options) => inProject(options, () => actions.init(options)))

  program
    .command("create [name]")
    .description(
      "Create an application with its official framework scaffolder and initialize baseui-cn."
    )
    .option("--framework <framework>", "next, tanstack-start, react-router or vite")
    .option("--package-manager <manager>", "npm, pnpm, yarn (2+) or bun")
    .option("--monorepo", "Create a workspace with the application in apps/web")
    .option("--color <preset>", "Theme color preset or hex such as 0e7490 (default cyan)")
    .option(
      "--body-font <preset>",
      "Body font: system, inter, geist, manrope or roboto (default system)"
    )
    .option(
      "--heading-font <preset>",
      "Heading font: system, inter, geist, manrope, montserrat, poppins or space-grotesk (default system)"
    )
    .option("--radius <preset>", "Radius: sm, md, lg or xl (default lg)")
    .option("-y, --yes", "Use defaults for unspecified framework, manager and structure")
    .action((name, options) => actions.create(name, options))

  program
    .command("add [components...]")
    .description("Add one or more components to your project. Pro items use @pro/<name>.")
    .option("-y, --yes", "Skip confirmation prompts", false)
    .option("-o, --overwrite", "Overwrite existing requested and dependency component files", false)
    .option("-a, --all", "Add all available components", false)
    .option("--css <path>", "Stylesheet file to update with theme variables")
    .option("-p, --path <path>", "Custom path to add components to")
    .option("--workspace <path>", "Target an application workspace relative to its root")
    .action((components, options) => inProject(options, () => actions.add(components, options)))

  program
    .command("list")
    .description("List all available installables in the registry.")
    .option("--json", "Output as JSON")
    .action(actions.list)

  program
    .command("update [components...]")
    .description("Replace existing installed components with the latest registry versions.")
    .option("-y, --yes", "Skip confirmation prompts", false)
    .option("-a, --all", "Update all available components", false)
    .option("--css <path>", "Stylesheet file to update with theme variables")
    .option("-p, --path <path>", "Custom path to update components in")
    .option("--workspace <path>", "Target an application workspace relative to its root")
    .action((components, options) => inProject(options, () => actions.update(components, options)))

  program
    .command("login")
    .description("Save your baseui-cn Pro token so add, update and mcp can install @pro/ items.")
    .option("--token <token>", "Token to save (prompts when omitted)")
    .action((options) => actions.login(options))

  program
    .command("logout")
    .description("Remove the saved baseui-cn Pro token.")
    .action(() => actions.logout())

  const mcpCommand = program
    .command("mcp")
    .description("Start the baseui-cn MCP server so AI tools can find and install components.")
    .action(() => actions.mcp())

  mcpCommand
    .command("init")
    .description("Add the baseui-cn MCP server to an AI tool's config.")
    .option("--client <client>", "claude, cursor, vscode or codex")
    .action((options) => actions.mcpInit(options))

  return program
}
