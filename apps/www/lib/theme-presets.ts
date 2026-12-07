import theme from "./__generated__/theme.json"
import { deriveColorIdentity, normalizeHexColor } from "./__generated__/custom-color"

export const themePresets = theme.presets
export type ColorPreset = keyof typeof themePresets.colors
export type RadiusPreset = keyof typeof themePresets.radii
/** A preset name, or a custom color stored as "#rrggbb". */
export type ColorChoice = ColorPreset | `#${string}`
export const defaultColor = themePresets.defaultColor as ColorPreset
export const defaultRadius = themePresets.defaultRadius as RadiusPreset
export { randomHexColor } from "./__generated__/custom-color"

export function isColorPreset(value: string): value is ColorPreset {
  return Object.hasOwn(themePresets.colors, value)
}
/** Accepts a preset name, "#rrggbb" or "rrggbb"; returns null for anything else. */
export function parseColorChoice(value: string | null | undefined): ColorChoice | null {
  if (!value) return null
  if (isColorPreset(value)) return value
  const hex = normalizeHexColor(value)
  return hex ? (hex as ColorChoice) : null
}
/** The value passed to `--color`: the preset name, or the hex without "#" so shells don't treat it as a comment. */
export function colorFlag(color: ColorChoice): string {
  return isColorPreset(color) ? color : color.slice(1)
}
export function colorLabel(color: ColorChoice): string {
  return isColorPreset(color) ? themePresets.colors[color].label : `Custom ${color}`
}
const derived = new Map<string, ReturnType<typeof deriveColorIdentity>>()
export function colorIdentity(color: ColorChoice, mode: "light" | "dark") {
  if (isColorPreset(color)) return themePresets.colors[color][mode]
  let identity = derived.get(color)
  if (!identity) {
    identity = deriveColorIdentity(color)
    derived.set(color, identity)
  }
  // Custom colors only carry identity variables; neutral surfaces come from the base theme.
  return { ...(mode === "dark" ? theme.dark : theme.light), ...identity[mode] }
}
export function themeVariables(color: ColorChoice, radius: RadiusPreset, mode: "light" | "dark") {
  return {
    ...theme.light,
    ...(mode === "dark" ? theme.dark : {}),
    ...colorIdentity(color, mode),
    "--radius": themePresets.radii[radius].value,
    "--control-radius": "var(--radius)",
  }
}
