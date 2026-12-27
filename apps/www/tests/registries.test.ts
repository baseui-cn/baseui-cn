import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { checkDirectory, checkListing, packageName } from "../../../scripts/check-registries.mjs"
import registries from "../public/registries.json"

const acme = {
  name: "@acme",
  title: "Acme UI",
  description: "Date and scheduling components.",
  homepage: "https://acme.dev",
  url: "https://acme.dev/r/{name}.json",
  repository: "https://github.com/acme/ui",
  license: "MIT",
}

const button = {
  name: "button",
  dependencies: ["@base-ui/react@^1.10.0"],
  files: [{ path: "button.tsx", content: 'import { Button } from "@base-ui/react/button"' }],
}

/** Serves the given URLs, and answers for the source repository and npm. */
function serve(files: Record<string, unknown>) {
  const responses: Record<string, unknown> = {
    "https://api.github.com/repos/acme/ui": { license: { spdx_id: "MIT" } },
    ...files,
  }
  return async (url: string) => {
    if (url in responses) return responses[url]
    if (url.startsWith("https://registry.npmjs.org/") && !url.includes("missing")) return {}
    throw Object.assign(new Error("returned 404"), { status: 404 })
  }
}

function check(item: Record<string, unknown>, files: Record<string, unknown> = {}) {
  return checkListing(acme, {
    getJson: serve({
      "https://acme.dev/r/registry.json": { items: [{ name: "button" }] },
      "https://acme.dev/r/button.json": { ...button, ...item },
      ...files,
    }),
  })
}

describe("registry directory format", () => {
  it("accepts the published directory", () => {
    expect(checkDirectory(registries)).toEqual([])
  })

  it.each([
    [{ name: "Acme" }, "lowercase"],
    [{ name: "@pro" }, "reserved"],
    [{ homepage: "http://acme.dev" }, "https"],
    [{ homepage: "javascript:alert(1)" }, "https"],
    [{ url: "https://acme.dev/r/button.json" }, "{name}"],
    [{ url: "https://acme.dev/r/{style}/{name}.json" }, "{name}"],
    [{ repository: "https://gitlab.com/acme/ui" }, "repository"],
    [{ license: "GPL-3.0" }, "license"],
    [{ description: "x".repeat(161) }, "160"],
    [{ logo: "<svg />" }, "unknown field"],
    [{ title: undefined }, "required"],
  ])("rejects %o", (change, message) => {
    expect(checkDirectory([{ ...acme, ...change }]).join("\n")).toContain(message)
  })

  it("rejects duplicates and entries out of order", () => {
    expect(checkDirectory([acme, acme]).join()).toContain("more than once")
    expect(checkDirectory([acme, { ...acme, name: "@aardvark" }]).join()).toContain("alphabetical")
  })
})

describe("registry live check", () => {
  it("reads the package name from a specifier", () => {
    expect(packageName("@base-ui/react@^1.10.0")).toBe("@base-ui/react")
    expect(packageName("vaul@1")).toBe("vaul")
  })

  it("passes a registry that follows the rules", async () => {
    const result = await check({})
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
    expect([...result.packages]).toEqual(["@base-ui/react"])
  })

  it.each([
    [{ dependencies: ["@base-ui/react", "vaul"] }, "uses Vaul"],
    [
      { files: [{ path: "a.tsx", content: 'import * as D from "@radix-ui/react-dialog"' }] },
      "uses Radix UI",
    ],
    [{ dependencies: [], files: [{ path: "a.tsx", content: "export {}" }] }, "no item uses"],
    [{ dependencies: ["@base-ui/react", "missing-package"] }, "doesn't exist on npm"],
    [{ files: [{ path: "a.tsx" }] }, "has no content"],
    [{ files: [{ path: "a", target: "../../.bashrc", content: "x" }] }, "outside the project"],
    [{ registryDependencies: ["@acme/gone"] }, "isn't listed"],
    [{ registryDependencies: ["https://acme.dev/r/gone.json"] }, "isn't listed"],
  ])("fails an item with %o", async (change, message) => {
    expect((await check(change)).errors.join("\n")).toContain(message)
  })

  it("flags what a reviewer should look at", async () => {
    const { errors, warnings } = await check({
      registryDependencies: ["dialog", "@other/thing"],
      envVars: { TOKEN: "" },
      files: [...button.files, { path: "a", target: ".github/workflows/a.yml", content: "x" }],
    })
    expect(errors).toEqual([])
    expect(warnings.join("\n")).toMatch(/environment variables/)
    expect(warnings.join("\n")).toMatch(/\.github\/workflows/)
    expect(warnings.join("\n")).toMatch(/@other\/thing/)
    expect(warnings.join("\n")).toMatch(/shadcn\/ui components by name/)
  })

  it("fails on a missing item, index or repository", async () => {
    const missing = { items: [{ name: "button" }, { name: "gone" }] }
    expect((await check({}, { "https://acme.dev/r/registry.json": missing })).errors).toEqual([
      "gone returned 404",
    ])
    const { errors } = await checkListing(
      { ...acme, repository: "https://github.com/acme/none" },
      { getJson: serve({}) }
    )
    expect(errors.join("\n")).toMatch(/repository doesn't exist/)
    expect(errors.join("\n")).toMatch(/index .* returned 404/)
  })

  it("passes our own registry", async () => {
    const entry = registries.find((registry) => registry.name === "@baseui-cn")!
    const { errors, items } = await checkListing(entry, {
      getJson: async (url: string) => {
        if (url.startsWith("https://api.github.com/")) return { license: { spdx_id: "MIT" } }
        if (url.startsWith("https://registry.npmjs.org/")) return {}
        const file = path.resolve(__dirname, "../public/r", path.basename(url))
        return JSON.parse(fs.readFileSync(file, "utf8"))
      },
    })
    expect(errors).toEqual([])
    expect(items).toBeGreaterThan(60)
  })
})
