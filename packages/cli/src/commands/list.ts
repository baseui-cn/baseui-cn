import chalk from "chalk"
import { fetchRegistry } from "../utils/registry"
import { PRO_SITE_URL, fetchProIndex } from "../utils/pro"

export async function list(options: { json: boolean }) {
  const [registry, proItems] = await Promise.all([fetchRegistry(), fetchProIndex()])

  if (options.json) {
    console.log(JSON.stringify([...registry.components, ...proItems], null, 2))
    return
  }

  console.log()
  console.log(chalk.bold(`Available installables (${registry.components.length})`))
  console.log()

  for (const component of registry.components) {
    const tags = component.tags?.length ? chalk.dim(` [${component.tags.join(", ")}]`) : ""
    console.log(`  ${chalk.cyan(component.name.padEnd(24))}${component.description}${tags}`)
  }

  if (proItems.length) {
    console.log()
    console.log(
      chalk.bold(`Pro (${proItems.length})`) + chalk.dim(`  needs a token: ${PRO_SITE_URL}`)
    )
    console.log()
    for (const item of proItems) {
      console.log(`  ${chalk.magenta(item.name.padEnd(28))}${item.description}`)
    }
  }

  console.log()
}
