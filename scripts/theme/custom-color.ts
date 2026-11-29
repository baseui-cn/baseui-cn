/**
 * Derives a full baseui-cn color identity (primary, accent and ring for light and dark)
 * from one hex color. Shared by the website and the CLI so a custom color previews
 * exactly as it installs. Contrast targets: 4.5:1 for text pairs, 3:1 for the ring.
 */
export type ColorIdentity = Record<
  "--primary" | "--primary-foreground" | "--accent" | "--accent-foreground" | "--ring",
  string
>

const HEX = /^#?([0-9a-f]{6})$/i
const LIGHT_SURFACE = "#ffffff"
const LIGHT_BACKGROUND = "#f8f9fb"
const DARK_SURFACE = "#101011"
const DARK_CARD = "#18181a"

/** Accepts "0e7490" or "#0e7490" and returns "#0e7490", or null when it is not a 6-digit hex. */
export function normalizeHexColor(value: string): string | null {
  const match = HEX.exec(value.trim())
  return match ? `#${match[1]!.toLowerCase()}` : null
}

type Hsl = [number, number, number]

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function rgbToHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")
}
function rgbToHsl([r, g, b]: [number, number, number]): Hsl {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l * 100]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h =
    max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, s * 100, l * 100]
}
function hslToHex([h, s, l]: Hsl): string {
  s = Math.max(0, Math.min(100, s)) / 100
  l = Math.max(0, Math.min(100, l)) / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255])
}
function luminance(hex: string): number {
  const channel = (v: number) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = hexToRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}
export function contrastRatio(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
/** Moves lightness in `step` increments until `ok` accepts the color. */
function adjustUntil([h, s, l]: Hsl, ok: (hex: string) => boolean, step: number): string {
  let hex = hslToHex([h, s, l])
  for (let i = 0; i < 100 && !ok(hex); i++) {
    l += step
    hex = hslToHex([h, s, l])
  }
  return hex
}
function untilContrast(hsl: Hsl, against: string, ratio: number, step: number): string {
  return adjustUntil(hsl, (hex) => contrastRatio(hex, against) >= ratio, step)
}
function mix(a: string, b: string, amount: number): string {
  const [x, y] = [hexToRgb(a), hexToRgb(b)]
  const blend = (i: 0 | 1 | 2) => x[i] * amount + y[i] * (1 - amount)
  return rgbToHex([blend(0), blend(1), blend(2)])
}

export function deriveColorIdentity(input: string): { light: ColorIdentity; dark: ColorIdentity } {
  const hex = normalizeHexColor(input)
  if (!hex) throw new Error(`Invalid color: ${input}. Use a 6-digit hex such as 0e7490.`)
  const [h, s, l] = rgbToHsl(hexToRgb(hex))
  const sat = Math.min(s, 90)

  // White text must stay readable on the primary and on its 90% opacity hover state.
  const lightPrimary = adjustUntil(
    [h, s, Math.min(l, 60)],
    (hex) => contrastRatio(mix(hex, LIGHT_SURFACE, 0.9), "#ffffff") >= 4.6,
    -2
  )
  const lightAccent = hslToHex([h, Math.min(sat, 85), 96.5])
  const light: ColorIdentity = {
    "--primary": lightPrimary,
    "--primary-foreground": "#ffffff",
    "--accent": lightAccent,
    "--accent-foreground": untilContrast([h, sat, Math.min(l, 45)], lightAccent, 4.6, -2),
    "--ring": untilContrast([h, sat, Math.min(l + 10, 62)], LIGHT_BACKGROUND, 3.1, -2),
  }

  const darkPrimary = untilContrast([h, Math.min(sat, 85), Math.max(l, 72)], DARK_SURFACE, 8, 2)
  const darkAccent = mix(darkPrimary, DARK_CARD, 0.14)
  const darkForeground = hslToHex([h, Math.min(sat, 35), 10])
  const dark: ColorIdentity = {
    "--primary": darkPrimary,
    "--primary-foreground":
      contrastRatio(darkForeground, darkPrimary) >= 4.6 ? darkForeground : "#000000",
    "--accent": darkAccent,
    "--accent-foreground": untilContrast([h, Math.min(sat, 85), 80], darkAccent, 4.6, 2),
    "--ring": untilContrast([h, Math.min(sat, 45), 62], DARK_SURFACE, 3, 2),
  }
  return { light, dark }
}

/** A random, well-saturated mid-tone hex color (without the #), for "Surprise me" buttons. */
export function randomHexColor(random: () => number = Math.random): string {
  const hue = Math.floor(random() * 360)
  const saturation = 55 + random() * 30
  const lightness = 42 + random() * 14
  return hslToHex([hue, saturation, lightness]).slice(1)
}
