/**
 * Checks the community registry directory, apps/www/public/registries.json.
 *
 * Usage:
 *   node scripts/check-registries.mjs                    # format only, no network
 *   node scripts/check-registries.mjs --live             # also fetch every registry
 *   node scripts/check-registries.mjs --live @acme       # only the named listings
 *   node scripts/check-registries.mjs --live --base old.json  # only listings that differ from old.json
 *
 * The live check reads registry files as data. It never runs or installs them.
 */
import { appendFile, readFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { isDeepStrictEqual } from "node:util"

const DIRECTORY = path.resolve(import.meta.dirname, "../apps/www/public/registries.json")
const FIELDS = ["name", "title", "description", "homepage", "url", "repository", "license"]
const LICENSES = ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD", "Unlicense"]
const RESERVED = new Set(["@shadcn", "@pro", "@baseui-cn-pro", "@base-ui", "@baseui"])
const MAX_BYTES = 5 * 1024 * 1024
const TIMEOUT_MS = 15_000

/** Packages that break a listing rule, with the rule they break. */
const FORBIDDEN = [
  [/^(@radix-ui\/.+|radix-ui)$/, "uses Radix UI"],
  [/^vaul$/, "uses Vaul"],
  [/^cmdk$/, "uses cmdk, which is built on Radix UI"],
  [/^@headlessui\/.+$/, "uses Headless UI"],
  [/^(react-aria|react-aria-components|@react-aria\/.+)$/, "uses React Aria"],
  [/^@ariakit\/.+$/, "uses Ariakit"],
  [/^@ark-ui\/.+$/, "uses Ark UI"],
  [/^(styled-components|@emotion\/.+|@stylexjs\/.+)$/, "is not styled with Tailwind CSS"],
]

/** Remote text ends up in CI logs, so keep it on one line and short. */
const clean = (value) =>
  String(value)
    .replace(/[\p{Cc}\p{Cf}`]/gu, " ")
    .slice(0, 160)

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value)
const list = (value) => (Array.isArray(value) ? value.filter((v) => typeof v === "string") : [])

function isHttpsUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password
  } catch {
    return false
  }
}

/** `@scope/pkg/sub@^1` and `pkg/sub` both become the package name. */
export function packageName(specifier) {
  return /^(@[^/@\s]+\/[^/@\s]+|[^/@\s]+)/.exec(specifier)?.[1] ?? null
}

function importedPackages(source) {
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"'\n]+)["']/g
  return [...source.matchAll(pattern)]
    .map(([, specifier]) => specifier)
    .filter((specifier) => !/^(\.|\/|@\/|~|#|[a-z]+:)/.test(specifier))
    .map(packageName)
    .filter(Boolean)
}

/** Format rules that need no network. Returns a list of problems. */
export function checkDirectory(entries) {
  if (!Array.isArray(entries)) return ["registries.json must be an array"]
  const problems = []
  const names = []

  entries.forEach((entry, index) => {
    if (!isObject(entry)) return problems.push(`Entry ${index + 1} must be an object`)
    const label = typeof entry.name === "string" ? clean(entry.name) : `Entry ${index + 1}`
    const add = (problem) => problems.push(`${label}: ${problem}`)

    for (const field of FIELDS) {
      if (typeof entry[field] !== "string" || !entry[field].trim()) add(`"${field}" is required`)
    }
    for (const key of Object.keys(entry)) {
      if (!FIELDS.includes(key)) add(`unknown field "${clean(key)}"`)
    }
    if (FIELDS.some((field) => typeof entry[field] !== "string")) return

    names.push(entry.name)
    if (!/^@[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.name)) {
      add(`"name" must be @ followed by lowercase letters, numbers and single hyphens`)
    }
    if (RESERVED.has(entry.name)) add("this name is reserved")
    if (entry.title.length > 40) add(`"title" must be 40 characters or fewer`)
    if (entry.description.length > 160) add(`"description" must be 160 characters or fewer`)
    if (!isHttpsUrl(entry.homepage)) add(`"homepage" must be an https URL`)
    if (!isHttpsUrl(entry.url)) add(`"url" must be an https URL`)
    if (entry.url.split("{name}").length !== 2 || /[{}]/.test(entry.url.replace("{name}", ""))) {
      add(`"url" must contain {name} once and no other placeholder`)
    }
    if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(entry.repository)) {
      add(`"repository" must look like https://github.com/owner/repo`)
    }
    if (!LICENSES.includes(entry.license)) add(`"license" must be one of ${LICENSES.join(", ")}`)
  })

  for (const name of new Set(names.filter((name, i) => names.indexOf(name) !== i))) {
    problems.push(`${clean(name)}: listed more than once`)
  }
  const sorted = names.toSorted()
  const misplaced = names.find((name, i) => name !== sorted[i])
  if (misplaced) problems.push(`${clean(misplaced)}: keep the list in alphabetical order by name`)
  return problems
}

/**
 * Fetches JSON with a time and size limit, retrying once when the network or
 * server fails. A status error carries `status`.
 */
export async function fetchJson(url, init = {}, attempt = 1) {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) {
      await response.body?.cancel()
      throw Object.assign(new Error(`returned ${response.status}`), { status: response.status })
    }
    const chunks = []
    let size = 0
    for await (const chunk of response.body ?? []) {
      size += chunk.length
      if (size > MAX_BYTES) throw Object.assign(new Error("is larger than 5 MB"), { final: true })
      chunks.push(chunk)
    }
    try {
      return JSON.parse(Buffer.concat(chunks).toString("utf8"))
    } catch {
      throw Object.assign(new Error("is not valid JSON"), { final: true })
    }
  } catch (error) {
    const final = error.final || (error.status && error.status < 500 && error.status !== 429)
    if (final || attempt === 2) throw error
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return fetchJson(url, init, attempt + 1)
  }
}

async function mapLimit(values, limit, run) {
  const queue = [...values]
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length) await run(queue.shift())
    })
  )
}

/**
 * Fetches a listing and every item in it. Errors block a listing. Warnings and
 * the package list are for the person reviewing it.
 */
export async function checkListing(entry, { getJson = fetchJson, githubToken } = {}) {
  const errors = []
  const warnings = []
  const packages = new Set()
  const result = { name: entry.name, items: 0, errors, warnings, packages }
  const itemUrl = (name) => entry.url.replace("{name}", name)

  const [owner, repo] = new URL(entry.repository).pathname.slice(1).split("/")
  try {
    const source = await getJson(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: {
        Accept: "application/vnd.github+json",
        ...(githubToken ? { Authorization: `Bearer ${githubToken}` } : {}),
      },
    })
    if (source.private) errors.push("the source repository is private")
    if (source.archived) errors.push("the source repository is archived")
    const spdx = source.license?.spdx_id
    if (!spdx || spdx === "NOASSERTION") {
      warnings.push("GitHub can't detect the repository's license, so check it by hand")
    } else if (spdx !== entry.license) {
      errors.push(`the repository's license is ${clean(spdx)}, not ${entry.license}`)
    }
  } catch (error) {
    if (error.status === 404) errors.push("the source repository doesn't exist or is private")
    else warnings.push(`couldn't check the source repository: it ${clean(error.message)}`)
  }

  let index
  try {
    index = await getJson(itemUrl("registry"))
  } catch (error) {
    errors.push(`the index ${clean(itemUrl("registry"))} ${clean(error.message)}`)
    return result
  }
  const indexItems = Array.isArray(index?.items) ? index.items : []
  const names = new Set()
  for (const item of indexItems) {
    if (typeof item?.name === "string" && /^[\w.-]+$/.test(item.name)) names.add(item.name)
    else errors.push(`the index has an item with an invalid name: ${clean(item?.name)}`)
  }
  if (!names.size) {
    errors.push("the index lists no items")
    return result
  }
  result.items = names.size

  const [prefix, suffix] = entry.url.split("{name}")
  const external = new Set()
  let usesBaseUI = false
  let shadcnItems = 0

  await mapLimit(names, 8, async (name) => {
    let item
    try {
      item = await getJson(itemUrl(name))
    } catch (error) {
      errors.push(`${name} ${clean(error.message)}`)
      return
    }
    if (!isObject(item) || item.name !== name) {
      errors.push(`${name} is not a registry item with that name`)
      return
    }

    const used = new Set(
      [...list(item.dependencies), ...list(item.devDependencies)].map(packageName).filter(Boolean)
    )
    for (const dependency of used) packages.add(dependency)

    for (const file of Array.isArray(item.files) ? item.files : []) {
      const where = clean(file?.target || file?.path)
      if (typeof file?.content !== "string" || !file.content.trim()) {
        errors.push(`${name}: ${where} has no content`)
        continue
      }
      if (/(^|[\\/])\.\.([\\/]|$)|^([\\/]|[a-z]:)/i.test(file.target ?? "")) {
        errors.push(`${name}: writes outside the project, to ${where}`)
      } else if (/(^|[\\/])(\.[^\\/]+|package\.json)/.test(file.target ?? "")) {
        warnings.push(`${name}: writes to ${where}`)
      }
      for (const imported of importedPackages(file.content)) used.add(imported)
    }
    if (isObject(item.envVars) && Object.keys(item.envVars).length) {
      warnings.push(`${name}: sets environment variables`)
    }

    if (used.has("@base-ui/react")) usesBaseUI = true
    for (const dependency of used) {
      const rule = FORBIDDEN.find(([pattern]) => pattern.test(dependency))?.[1]
      if (rule) errors.push(`${name}: ${rule} (${clean(dependency)})`)
    }

    for (const dependency of list(item.registryDependencies)) {
      let own = null
      if (dependency.startsWith(`${entry.name}/`)) own = dependency.slice(entry.name.length + 1)
      else if (dependency.startsWith(`${owner}/${repo}/`)) continue
      else if (dependency.startsWith(prefix) && dependency.endsWith(suffix)) {
        own = dependency.slice(prefix.length, dependency.length - suffix.length)
      }
      if (own !== null) {
        if (!names.has(own)) errors.push(`${name}: depends on ${clean(own)}, which isn't listed`)
      } else if (/[/:]/.test(dependency)) external.add(clean(dependency))
      else shadcnItems++
    }
  })

  await mapLimit(packages, 8, async (dependency) => {
    try {
      await getJson(`https://registry.npmjs.org/${dependency.replace("/", "%2f")}/latest`)
    } catch (error) {
      if (error.status === 404) errors.push(`${clean(dependency)} doesn't exist on npm`)
      else warnings.push(`couldn't look up ${clean(dependency)} on npm`)
    }
  })

  if (!usesBaseUI) errors.push("no item uses @base-ui/react")
  if (shadcnItems) {
    warnings.push(
      "some items install shadcn/ui components by name, which can be the Radix UI versions in projects set up that way"
    )
  }
  if (external.size) {
    warnings.push(`installs items from other registries: ${[...external].sort().join(", ")}`)
  }
  errors.sort()
  warnings.sort()
  return result
}

function report({ name, items, errors, warnings, packages }) {
  const lines = [`${errors.length ? "Failed" : "Passed"}: ${name} (${items} items)`]
  const limited = (label, values) => {
    for (const value of values.slice(0, 30)) lines.push(`  ${label}: ${value}`)
    if (values.length > 30) lines.push(`  ${label}: and ${values.length - 30} more`)
  }
  limited("error", errors)
  limited("review", warnings)
  if (packages.size) lines.push(`  npm packages: ${[...packages].map(clean).sort().join(", ")}`)
  return lines.join("\n")
}

async function main(args) {
  const baseIndex = args.indexOf("--base")
  const basePath = baseIndex === -1 ? null : args[baseIndex + 1]
  if (baseIndex !== -1 && !basePath) throw new Error("--base needs a file")
  const only = args.filter((arg) => arg.startsWith("@"))

  const entries = JSON.parse(await readFile(DIRECTORY, "utf8"))
  const problems = checkDirectory(entries)
  if (problems.length) {
    console.error(problems.join("\n"))
    process.exitCode = 1
    return
  }
  console.log(`registries.json is valid (${entries.length} listed)`)
  if (!args.includes("--live")) return

  const missing = only.filter((name) => !entries.some((entry) => entry.name === name))
  if (missing.length) throw new Error(`Not listed: ${missing.join(", ")}`)
  const base = basePath ? JSON.parse(await readFile(basePath, "utf8")) : []
  const selected = entries.filter(
    (entry) =>
      (!only.length || only.includes(entry.name)) &&
      !base.some((before) => isDeepStrictEqual(before, entry))
  )
  if (!selected.length) console.log("No listings to check")

  const reports = []
  for (const entry of selected) {
    const result = await checkListing(entry, { githubToken: process.env.GITHUB_TOKEN })
    if (result.errors.length) process.exitCode = 1
    reports.push(report(result))
    console.log(reports.at(-1))
  }
  if (process.env.GITHUB_STEP_SUMMARY && reports.length) {
    await appendFile(
      process.env.GITHUB_STEP_SUMMARY,
      `## Community registries\n\n\`\`\`text\n${reports.join("\n\n")}\n\`\`\`\n`
    )
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv.slice(2))
}
