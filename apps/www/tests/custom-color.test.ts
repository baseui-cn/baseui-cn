import { describe, expect, it } from "vitest"
import {
  contrastRatio,
  deriveColorIdentity,
  randomHexColor,
} from "@/lib/__generated__/custom-color"
import { setupCommand, setupFromSearchParams, setupToSearchParams } from "@/lib/setup-command"
import { colorFlag, defaultColor, parseColorChoice } from "@/lib/theme-presets"

const base = {
  framework: "next",
  projectMode: "new",
  structure: "single",
  packageManager: "npm",
  projectName: "my-app",
  workspace: "",
} as const

describe("custom colors", () => {
  it("defaults to Cyan", () => {
    expect(defaultColor).toBe("cyan")
  })

  it("parses presets and hex values, and rejects anything else", () => {
    expect(parseColorChoice("rose")).toBe("rose")
    expect(parseColorChoice("E11D48")).toBe("#e11d48")
    expect(parseColorChoice("#e11d48")).toBe("#e11d48")
    expect(parseColorChoice("red")).toBeNull()
    expect(parseColorChoice("#e11d4")).toBeNull()
    expect(colorFlag("#e11d48")).toBe("e11d48")
  })

  it("puts a custom color in the command without a shell-comment #", () => {
    const command = setupCommand({ ...base, color: "#e11d48" })
    expect(command.primary).toContain("--color e11d48 ")
  })

  it("round-trips a custom color through a shared link", () => {
    const params = setupToSearchParams({
      input: base,
      color: "#e11d48",
      radius: "lg",
      bodyFont: "system",
      headingFont: "system",
    })
    expect(params.get("color")).toBe("e11d48")
    expect(setupFromSearchParams(params).color).toBe("#e11d48")
  })

  it("derives readable pairs for many random colors", () => {
    let seed = 7
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < 300; i++) {
      const { light, dark } = deriveColorIdentity(randomHexColor(random))
      expect(
        contrastRatio(light["--primary"], light["--primary-foreground"])
      ).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(light["--accent"], light["--accent-foreground"])).toBeGreaterThanOrEqual(
        4.5
      )
      expect(contrastRatio(dark["--primary"], dark["--primary-foreground"])).toBeGreaterThanOrEqual(
        4.5
      )
      expect(contrastRatio(dark["--accent"], dark["--accent-foreground"])).toBeGreaterThanOrEqual(
        4.5
      )
      expect(contrastRatio(light["--ring"], "#f8f9fb")).toBeGreaterThanOrEqual(3)
      expect(contrastRatio(dark["--ring"], "#101011")).toBeGreaterThanOrEqual(3)
    }
  })
})
