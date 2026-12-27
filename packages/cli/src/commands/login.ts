import chalk from "chalk"
import ora from "ora"
import prompts from "prompts"
import {
  PRO_SITE_URL,
  PRO_TOKEN_ENV,
  credentialsPath,
  getProToken,
  removeProToken,
  saveProToken,
  verifyProToken,
} from "../utils/pro"

export async function login(options: { token?: string }) {
  let token = options.token?.trim()

  if (!token) {
    console.log()
    console.log(`Paste your baseui-cn Pro token. Find it at ${chalk.cyan(PRO_SITE_URL)}.`)
    const answer = await prompts({
      type: "password",
      name: "token",
      message: "Pro token",
      validate: (value: string) => (value.trim() ? true : "Paste a token"),
    })
    token = answer.token?.trim()
    if (!token) return
  }

  const spinner = ora("Checking token...").start()
  let info
  try {
    info = await verifyProToken(token)
  } catch (error) {
    spinner.fail("Token not accepted")
    throw error
  }
  await saveProToken(token)
  spinner.succeed("Logged in to baseui-cn Pro")

  const details = [
    info.plan ? `Plan: ${info.plan}` : "",
    info.updatesUntil ? `New items until: ${info.updatesUntil}` : "",
    `Saved to ${credentialsPath()}`,
  ].filter(Boolean)
  details.forEach((line) => console.log(chalk.dim(`  ${line}`)))
  if (process.env[PRO_TOKEN_ENV]) {
    console.log(
      chalk.yellow(`  ${PRO_TOKEN_ENV} is set and takes precedence over the saved token.`)
    )
  }
  console.log()
  console.log(`Install Pro items with ${chalk.cyan("npx baseui-cn add @pro/<name>")}.`)
  console.log()
}

export async function logout() {
  const removed = await removeProToken()
  console.log()
  console.log(removed ? "Removed the saved Pro token." : "No saved Pro token.")
  const current = await getProToken()
  if (current?.source === "env") {
    console.log(chalk.dim(`${PRO_TOKEN_ENV} is still set in this shell.`))
  }
  console.log()
}
