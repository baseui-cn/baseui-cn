import axe from "axe-core"

// Rules jsdom cannot evaluate (no layout or computed colour) or that only apply to whole pages.
const DISABLED_RULES = [
  "color-contrast",
  "region",
  "landmark-one-main",
  "page-has-heading-one",
  "landmark-unique",
  "scrollable-region-focusable",
]

export async function axeViolations(container: Element) {
  const result = await axe.run(container, {
    rules: Object.fromEntries(DISABLED_RULES.map((id) => [id, { enabled: false }])),
  })
  return result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 3).map((node) => node.html.slice(0, 200)),
  }))
}
