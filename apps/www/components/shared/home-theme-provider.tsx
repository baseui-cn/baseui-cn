"use client"

import * as React from "react"
import { typography, type BodyFont, type HeadingFont } from "@/lib/typography-presets"
import { Drawer } from "@/components/ui/drawer"
import { SETUP_OPEN_PARAM } from "@/lib/setup-command"
import { defaultRadius, type ColorChoice, type RadiusPreset } from "@/lib/theme-presets"
import { useSiteColor } from "@/components/shared/site-color"

const HomeThemeContext = React.createContext<{
  bodyFont: BodyFont
  headingFont: HeadingFont
  setBodyFont: (font: BodyFont) => void
  setHeadingFont: (font: HeadingFont) => void
  color: ColorChoice
  radius: RadiusPreset
  setColor: (color: ColorChoice) => void
  setRadius: (radius: RadiusPreset) => void
  setupOpen: boolean
} | null>(null)
export function useHomeTheme() {
  const value = React.useContext(HomeThemeContext)
  if (!value) throw new Error("Setup theme preview requires HomeThemeProvider")
  return value
}
export function HomeThemeProvider({ children }: { children: React.ReactNode }) {
  const [bodyFont, setBodyFont] = React.useState<BodyFont>(typography.defaultBodyFont as BodyFont)
  const [headingFont, setHeadingFont] = React.useState<HeadingFont>(
    typography.defaultHeadingFont as HeadingFont
  )
  const { color, setColor } = useSiteColor()
  const [radius, setRadius] = React.useState(defaultRadius)
  const [setupOpen, setSetupOpen] = React.useState(false)

  // A shared setup link (/?create&color=…) opens the Create project drawer on arrival.
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).has(SETUP_OPEN_PARAM)) setSetupOpen(true)
  }, [])

  const handleOpenChange = React.useCallback((open: boolean) => {
    setSetupOpen(open)
    if (!open && window.location.search) {
      window.history.replaceState(null, "", window.location.pathname + window.location.hash)
    }
  }, [])
  return (
    <HomeThemeContext.Provider
      value={{
        color,
        radius,
        setColor,
        setRadius,
        bodyFont,
        headingFont,
        setBodyFont,
        setHeadingFont,
        setupOpen,
      }}
    >
      <Drawer side="right" open={setupOpen} onOpenChange={handleOpenChange}>
        <div className="flex min-h-screen flex-col">{children}</div>
      </Drawer>
    </HomeThemeContext.Provider>
  )
}
