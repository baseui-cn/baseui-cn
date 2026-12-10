#!/usr/bin/env node
/**
 * Publishes the registry in the shadcn registry format at apps/www/public/r, so
 * `npx shadcn add @baseui-cn/drawer` and the shadcn MCP server can install it.
 *
 *   r/registry.json   - index of every item (files without content)
 *   r/{name}.json     - one registry item per component, block and theme
 *
 * Reads the same metadata as scripts/build-registry.mjs, so both registries ship
 * identical component source. Pass --check to verify the committed output.
 *
 * Dependencies between items are absolute URLs, so they resolve with or without
 * the @baseui-cn namespace configured. Set BASEUI_CN_REGISTRY_URL to build the
 * registry against another host, for example a local server while testing.
 */
import { mkdir, readFile, readdir, rm, writeFile } from "fs/promises"
import { join } from "path"
import { themeParts } from "./build-theme.mjs"
import { REPO_ROOT, UI_DIR, componentMeta } from "./registry-meta.mjs"

const HOMEPAGE = "https://baseui-cn.com"
const BASE_URL = (process.env.BASEUI_CN_REGISTRY_URL ?? `${HOMEPAGE}/r`).replace(/\/$/, "")
const OUTPUT_DIR = join(REPO_ROOT, "apps", "www", "public", "r")
const CHECK = process.argv.includes("--check")
const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json"
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json"
const SOURCE_ROOT = "registry/baseui-cn"

const UTILS_CONTENT = `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
`

// Semantic colors baseui-cn adds on top of the shadcn palette. Components rely
// on them, so `foundation` adds them without touching the project's own colors.
const EXTRA_COLOR_TOKENS = [
  "--destructive-foreground",
  "--success",
  "--success-foreground",
  "--warning",
  "--warning-foreground",
  "--info",
  "--info-foreground",
]

const itemUrl = (name) => `${BASE_URL}/${name}.json`

function resolveSourceFilePath(sourcePath) {
  const normalizedPath = sourcePath.replaceAll("\\", "/")
  if (/^(apps|packages|scripts)\//.test(normalizedPath)) {
    return join(REPO_ROOT, ...normalizedPath.split("/"))
  }
  return join(UI_DIR, sourcePath)
}

/**
 * Maps a baseui-cn install path to a shadcn file. UI files go to the project's
 * `ui` alias, hooks to `hooks`, and other files keep their folder under the
 * `components` or `lib` alias.
 */
function toShadcnFile(targetPath) {
  const path = targetPath.replaceAll("\\", "/")
  const fileName = path.split("/").pop()

  if (!path.includes("/") || path.startsWith("components/ui/")) {
    return { path: `${SOURCE_ROOT}/ui/${fileName}`, type: "registry:ui" }
  }
  if (path.startsWith("hooks/")) {
    return { path: `${SOURCE_ROOT}/hooks/${fileName}`, type: "registry:hook" }
  }
  if (path.startsWith("components/")) {
    const rest = path.slice("components/".length)
    return {
      path: `${SOURCE_ROOT}/components/${rest}`,
      type: "registry:component",
      target: `@components/${rest}`,
    }
  }
  if (path.startsWith("types/")) {
    return {
      path: `${SOURCE_ROOT}/${path}`,
      type: "registry:file",
      target: path,
    }
  }
  throw new Error(`No shadcn target for ${targetPath}`)
}

/** Converts plain CSS (rules, at-rules, declarations) to the registry `css` object. */
function cssToObject(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, "")
  let index = 0

  function parseBlock() {
    const result = {}
    let buffer = ""
    while (index < css.length) {
      const char = css[index++]
      if (char === "{") {
        const key = buffer.trim().replace(/\s+/g, " ")
        buffer = ""
        const body = parseBlock()
        if (key in result) throw new Error(`Duplicate CSS key: ${key}`)
        result[key] = body
      } else if (char === "}") {
        addDeclaration(result, buffer)
        return result
      } else if (char === ";") {
        addDeclaration(result, buffer)
        buffer = ""
      } else {
        buffer += char
      }
    }
    addDeclaration(result, buffer)
    return result
  }

  function addDeclaration(target, text) {
    const declaration = text.trim()
    if (!declaration) return
    const colon = declaration.indexOf(":")
    if (colon === -1) throw new Error(`Unsupported CSS: ${declaration}`)
    target[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
  }

  return parseBlock()
}

function pick(vars, keys) {
  return Object.fromEntries(keys.filter((key) => key in vars).map((key) => [key, vars[key]]))
}

function stripDashes(vars) {
  return Object.fromEntries(Object.entries(vars).map(([key, value]) => [key.slice(2), value]))
}

function colorMappings(tokens) {
  return stripDashes(
    pick(
      themeParts.mappings,
      tokens.map((token) => `--color-${token.slice(2)}`)
    )
  )
}

function buildThemeItems() {
  const { presets, mappings, rootVars, darkVars } = themeParts
  const extraLight = pick(rootVars, EXTRA_COLOR_TOKENS)
  const extraDark = pick(darkVars, EXTRA_COLOR_TOKENS)

  const foundation = {
    name: "foundation",
    type: "registry:item",
    title: "Foundation",
    description:
      "Status colors, keyframes and label hit areas that baseui-cn components use. Adds what is missing and keeps your existing theme.",
    cssVars: {
      theme: colorMappings(EXTRA_COLOR_TOKENS),
      light: stripDashes(extraLight),
      dark: stripDashes(extraDark),
    },
    css: cssToObject(themeParts.foundation),
    categories: ["theme"],
  }

  const themeItem = (name, title, description, light, dark) => ({
    name,
    type: "registry:theme",
    title,
    description,
    cssVars: {
      theme: stripDashes(mappings),
      light: stripDashes(light),
      dark: stripDashes(dark),
    },
    categories: ["theme"],
  })

  const defaultColor = presets.colors[presets.defaultColor]
  const themes = [
    themeItem(
      "theme",
      "baseui-cn theme",
      `The default baseui-cn theme (${defaultColor.label}). Replaces the project's color and radius variables.`,
      rootVars,
      darkVars
    ),
    ...Object.entries(presets.colors).map(([id, preset]) =>
      themeItem(
        `theme-${id}`,
        `${preset.label} theme`,
        `The baseui-cn ${preset.label} color theme. Replaces the project's color and radius variables.`,
        { "--radius": themeParts.defaultRadius, ...preset.light },
        preset.dark
      )
    ),
  ]

  return [foundation, ...themes]
}

async function buildComponentItems() {
  const items = []
  for (const meta of Object.values(componentMeta)) {
    const files = await Promise.all(
      meta.files.map(async (file) => ({
        ...toShadcnFile(file.targetPath),
        content: await readFile(resolveSourceFilePath(file.sourcePath), "utf-8"),
      }))
    )
    const registryDependencies = [
      ...new Set(["utils", "foundation", ...meta.registryDeps.filter((dep) => dep !== "utils")]),
    ].map(itemUrl)

    items.push({
      name: meta.name,
      type: meta.type === "block" ? "registry:block" : "registry:ui",
      title: meta.label,
      description: meta.description,
      dependencies: [...new Set(meta.deps)],
      registryDependencies,
      files,
      categories: [...new Set([meta.section, ...(meta.tags ?? [])].filter(Boolean))].map((c) =>
        c.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "-")
      ),
      meta: {
        docs: `${HOMEPAGE}/docs/components/${meta.name}`,
        ...(meta.baseUIPrimitive ? { baseUIPrimitive: meta.baseUIPrimitive } : {}),
      },
    })
  }
  return items
}

const utils = {
  name: "utils",
  type: "registry:lib",
  title: "Utils",
  description: "The cn() helper that merges Tailwind classes.",
  dependencies: ["clsx", "tailwind-merge"],
  files: [{ path: `${SOURCE_ROOT}/lib/utils.ts`, type: "registry:lib", content: UTILS_CONTENT }],
}

const items = [utils, ...buildThemeItems(), ...(await buildComponentItems())].map((item) => ({
  $schema: ITEM_SCHEMA,
  author: "baseui-cn (https://baseui-cn.com)",
  ...item,
}))

const registry = {
  $schema: REGISTRY_SCHEMA,
  name: "baseui-cn",
  homepage: HOMEPAGE,
  items: items.map(({ $schema, files, ...item }) => ({
    ...item,
    ...(files ? { files: files.map(({ content, ...file }) => file) } : {}),
  })),
}

const outputs = new Map([
  ["registry.json", registry],
  ...items.map((item) => [`${item.name}.json`, item]),
])

if (CHECK) {
  const problems = []
  for (const [fileName, data] of outputs) {
    const expected = `${JSON.stringify(data, null, 2)}\n`
    const actual = await readFile(join(OUTPUT_DIR, fileName), "utf-8").catch(() => null)
    if (actual !== expected) problems.push(fileName)
  }
  const extra = (await readdir(OUTPUT_DIR).catch(() => [])).filter((file) => !outputs.has(file))
  problems.push(...extra.map((file) => `${file} (stale)`))
  if (problems.length) {
    console.error(
      `shadcn registry is out of date. Run pnpm registry:build.\n  ${problems.join("\n  ")}`
    )
    process.exit(1)
  }
  console.log(`shadcn registry: ${items.length} items verified`)
} else {
  await mkdir(OUTPUT_DIR, { recursive: true })
  for (const file of await readdir(OUTPUT_DIR)) {
    if (!outputs.has(file)) await rm(join(OUTPUT_DIR, file), { force: true })
  }
  for (const [fileName, data] of outputs) {
    await writeFile(join(OUTPUT_DIR, fileName), `${JSON.stringify(data, null, 2)}\n`)
  }
  console.log(`shadcn registry: ${items.length} items written to apps/www/public/r`)
}
