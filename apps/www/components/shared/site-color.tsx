"use client"

import * as React from "react"
import {
  colorIdentity,
  defaultColor,
  parseColorChoice,
  type ColorChoice,
} from "@/lib/theme-presets"

const COLOR_KEY = "baseui-cn-color"
const CSS_KEY = "baseui-cn-color-css"
const STYLE_ID = "baseui-site-color"

/**
 * Runs before first paint (see app/layout.tsx) so a returning visitor's color shows
 * without a flash. It only replays CSS the provider below already computed.
 */
export const siteColorBootScript = `try{var c=localStorage.getItem("${CSS_KEY}");if(c){var s=document.createElement("style");s.id="${STYLE_ID}";s.textContent=c;document.head.appendChild(s)}}catch(e){}`

function siteColorCss(color: ColorChoice) {
  const block = (selector: string, mode: "light" | "dark") => {
    const identity = colorIdentity(color, mode) as Record<string, string>
    const vars = ["--primary", "--primary-foreground", "--accent", "--accent-foreground", "--ring"]
      .map((name) => `${name}:${identity[name]};`)
      .join("")
    return `${selector}{${vars}}`
  }
  // html:root and html.dark outrank the generated :root/.dark defaults.
  return block("html:root", "light") + block("html.dark", "dark")
}

const SiteColorContext = React.createContext<{
  color: ColorChoice
  setColor: (color: ColorChoice) => void
} | null>(null)

export function useSiteColor() {
  const value = React.useContext(SiteColorContext)
  if (!value) throw new Error("useSiteColor requires SiteColorProvider")
  return value
}

/** The color a visitor picks on the home page applies to the whole site and is remembered. */
export function SiteColorProvider({ children }: { children: React.ReactNode }) {
  const [color, setColorState] = React.useState<ColorChoice>(defaultColor)
  const [ready, setReady] = React.useState(false)

  React.useEffect(() => {
    try {
      const saved = parseColorChoice(localStorage.getItem(COLOR_KEY))
      if (saved) setColorState(saved)
    } catch {}
    setReady(true)
  }, [])

  React.useEffect(() => {
    if (!ready) return
    const isDefault = color === defaultColor
    let style = document.getElementById(STYLE_ID)
    if (isDefault) style?.remove()
    else {
      if (!style) {
        style = document.createElement("style")
        style.id = STYLE_ID
        document.head.appendChild(style)
      }
      style.textContent = siteColorCss(color)
    }
    try {
      if (isDefault) {
        localStorage.removeItem(COLOR_KEY)
        localStorage.removeItem(CSS_KEY)
      } else {
        localStorage.setItem(COLOR_KEY, color)
        localStorage.setItem(CSS_KEY, style!.textContent ?? "")
      }
    } catch {}
  }, [color, ready])

  const value = React.useMemo(() => ({ color, setColor: setColorState }), [color])
  return <SiteColorContext.Provider value={value}>{children}</SiteColorContext.Provider>
}
