import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const directory = path.join(__dirname, "../content/docs/components")
const slugs = readdirSync(directory)
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => file.replace(/\.mdx$/, ""))

const sections = [
  "## When to use",
  "## When not to use",
  "## Keyboard",
  "## Accessibility",
  "## Notes for AI",
]

describe.each(slugs)("%s docs page", (slug) => {
  const source = readFileSync(path.join(directory, `${slug}.mdx`), "utf8")
  const lines = source.replace(/^```[\s\S]*?^```/gm, "").split("\n")

  it("has the guidance sections once, in order", () => {
    expect(lines.filter((line) => sections.includes(line))).toEqual(sections)
  })

  it("shows the agent commands for this component", () => {
    expect(source.match(/<ForAgents name="[^"]+" \/>/g)).toEqual([`<ForAgents name="${slug}" />`])
  })

  it("only links to component pages that exist", () => {
    const links = [...source.matchAll(/\]\(\/docs\/components\/([a-z0-9-]+)/g)].map((m) => m[1])
    expect(links.filter((link) => !slugs.includes(link))).toEqual([])
  })
})
