import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const directory = path.join(__dirname, "../components/ui")

// A display utility behind a pointer variant sorts after `hidden` and `sm:hidden`,
// so a trigger that should be hidden would show on touch screens.
describe("touch styles", () => {
  it.each(["button", "breadcrumb", "dropdown-menu", "popover", "preview-card", "tooltip"])(
    "%s does not set display for coarse pointers",
    (name) => {
      expect(readdirSync(directory)).toContain(`${name}.tsx`)
      const source = readFileSync(path.join(directory, `${name}.tsx`), "utf8")
      expect(source).not.toMatch(
        /pointer-coarse:(\[[^\]]*\]:)?(inline|block|flex|grid|inline-\w+)[\s"]/
      )
    }
  )
})
