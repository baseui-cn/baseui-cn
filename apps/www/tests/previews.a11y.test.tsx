import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { ToastProvider } from "@/components/ui/toast"
import { previewMap } from "@/components/previews/component-previews-map"
import { axeViolations } from "./axe"

const entries = Object.entries(previewMap)

describe("component previews", () => {
  it("has previews to test", () => {
    expect(entries.length).toBeGreaterThan(100)
  })

  it.each(entries)("%s renders without axe violations", async (_name, Preview) => {
    const { container } = render(
      <ToastProvider>
        <Preview />
      </ToastProvider>
    )
    expect(container.firstChild).not.toBeNull()
    expect(await axeViolations(container)).toEqual([])
  })
})
