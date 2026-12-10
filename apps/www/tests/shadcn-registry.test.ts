import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const REGISTRY_DIR = path.resolve(__dirname, "../public/r")
const BASE_URL = "https://baseui-cn.com/r/"
const ITEM_TYPES = new Set([
  "registry:lib",
  "registry:block",
  "registry:component",
  "registry:ui",
  "registry:hook",
  "registry:theme",
  "registry:style",
  "registry:item",
  "registry:file",
  "registry:page",
])

type RegistryFile = { path: string; type: string; target?: string; content?: string }
type RegistryItem = {
  name: string
  type: string
  registryDependencies?: string[]
  files?: RegistryFile[]
}

const readJson = (file: string) =>
  JSON.parse(fs.readFileSync(path.join(REGISTRY_DIR, file), "utf8"))
const index = readJson("registry.json") as { name: string; items: RegistryItem[] }
const itemFiles = fs.readdirSync(REGISTRY_DIR).filter((file) => file !== "registry.json")

describe("shadcn registry", () => {
  it("lists every item file in registry.json, without file contents", () => {
    expect(index.name).toBe("baseui-cn")
    expect(index.items.map((item) => `${item.name}.json`).sort()).toEqual(itemFiles.sort())
    for (const item of index.items) {
      for (const file of item.files ?? []) expect(file.content).toBeUndefined()
    }
  })

  it.each(itemFiles)("%s is a complete registry item", (file) => {
    const item = readJson(file) as RegistryItem
    expect(ITEM_TYPES.has(item.type)).toBe(true)

    for (const entry of item.files ?? []) {
      expect(ITEM_TYPES.has(entry.type)).toBe(true)
      expect(entry.content?.length).toBeGreaterThan(0)
      if (entry.type === "registry:file" || entry.type === "registry:page") {
        expect(entry.target).toBeTruthy()
      }
    }

    for (const dependency of item.registryDependencies ?? []) {
      expect(dependency.startsWith(BASE_URL)).toBe(true)
      expect(itemFiles).toContain(dependency.slice(BASE_URL.length))
    }
  })

  it("ships no import that the registry cannot resolve", () => {
    const installed = new Set<string>()
    const imports = new Set<string>()
    for (const file of itemFiles) {
      for (const entry of (readJson(file) as RegistryItem).files ?? []) {
        const target = entry.target ?? ""
        const name = entry.path
          .split("/")
          .pop()!
          .replace(/\.tsx?$/, "")
        if (entry.type === "registry:ui") installed.add(`@/components/ui/${name}`)
        if (entry.type === "registry:hook") installed.add(`@/hooks/${name}`)
        if (entry.type === "registry:lib") installed.add(`@/lib/${name}`)
        if (target)
          installed.add(
            `@/${target.replace(/^@components\//, "components/").replace(/\.tsx?$/, "")}`
          )
        for (const [, specifier] of entry.content!.matchAll(/from "(@\/[^"]+)"/g))
          imports.add(specifier)
      }
    }
    expect([...imports].filter((specifier) => !installed.has(specifier))).toEqual([])
  })
})
