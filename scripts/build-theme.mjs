import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const theme = JSON.parse(fs.readFileSync(path.join(root, "scripts/theme-definition.json"), "utf8"))
// A preset owns the complete palette, including shared neutral surfaces/borders.
const presets = {
  ...theme.presets,
  colors: Object.fromEntries(
    Object.entries(theme.presets.colors).map(([id, preset]) => [
      id,
      {
        ...preset,
        light: { ...theme.light, ...preset.light },
        dark: { ...theme.dark, ...preset.dark },
      },
    ])
  ),
}
const typography = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/typography-definition.json"), "utf8")
)
const defaultColor = presets.colors[presets.defaultColor]
const defaultRadius = presets.radii[presets.defaultRadius].value
const identityKeys = [
  "--primary",
  "--primary-foreground",
  "--accent",
  "--accent-foreground",
  "--ring",
]
for (const [id, preset] of Object.entries(theme.presets.colors)) {
  for (const mode of ["light", "dark"]) {
    if (Object.keys(preset[mode]).sort().join() !== [...identityKeys].sort().join())
      throw new Error(`Invalid identity variables for ${id}/${mode}`)
  }
}
// Validate every alias graph before distributing it. External runtime styling
// is unnecessary: all public variable references resolve within this schema.
for (const mode of ["light", "dark"])
  for (const preset of Object.values(presets.colors)) {
    const vars = { "--radius": defaultRadius, ...theme.shared, ...theme[mode], ...preset[mode] }
    const visit = (name, chain = []) => {
      if (!(name in vars)) throw new Error(`Undefined theme alias: ${name}`)
      if (chain.includes(name))
        throw new Error(`Circular theme alias: ${[...chain, name].join(" -> ")}`)
      for (const [, next] of vars[name].matchAll(/var\((--[\w-]+)/g)) visit(next, [...chain, name])
    }
    for (const name of Object.keys(vars)) visit(name)
  }
const block = (selector, vars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n")}\n}`
const strategy = "@custom-variant dark (&:where(.dark, .dark *));"
// Keyframes for the loading indicator, progress and the date picker's month and view
// transitions. Popup families own their lifecycle transitions.
// Date picker month and view transitions. `baseui-cn add` also appends these to
// stylesheets whose foundation predates them.
const pickerKeyframes = `/* Date picker month and view transitions. */
@keyframes rdp-view-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes rdp-view-scale { from { opacity: 0; transform: scale(0.985); } to { opacity: 1; transform: scale(1); } }
@keyframes rdp-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes rdp-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes rdp-slide-in-left { from { transform: translateX(-100%); } to { transform: translateX(0); } }
@keyframes rdp-slide-in-right { from { transform: translateX(100%); } to { transform: translateX(0); } }
@keyframes rdp-slide-out-left { from { transform: translateX(0); } to { transform: translateX(-100%); } }
@keyframes rdp-slide-out-right { from { transform: translateX(0); } to { transform: translateX(100%); } }
`
const foundation = `/* baseui-cn foundation */
@layer base {
  :root { color-scheme: light; }
  .dark { color-scheme: dark; }
}
@keyframes loading-spin { to { transform: rotate(360deg); } }
@keyframes feedback-progress { from { transform: translateX(-100%); } to { transform: translateX(350%); } }
${pickerKeyframes}@utility loading-spinner { animation: loading-spin 1s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .loading-spinner { animation: none; }
}

/* Labels next to a checkbox, radio or switch are part of its click target. */
@layer components {
  :where(
    label:has([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"]),
    [data-slot="field-item"]:has([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"]),
    *:has(> :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])) > :is(div, span) > label,
    *:has(> :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])) > label
  ) {
    min-height: 1.5rem;
  }
  @media (pointer: coarse) {
    :where(
      label:has([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"]),
      [data-slot="field-item"]:has([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"]),
      *:has(> :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])) > :is(div, span) > label,
      *:has(> :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])) > label
    ) {
      min-height: 2.75rem;
      min-width: 2.75rem;
    }
  }
}
:where(
  label:has(:is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])[data-disabled]),
  :is([data-slot="checkbox"], [data-slot="radio-group-item"], [data-slot="switch"])[data-disabled] ~ label,
  :is([data-slot="checkbox-group"], [data-slot="radio-group"])[data-disabled] label,
  [data-slot="number-field"][data-disabled] label
) {
  color: var(--muted-foreground);
  cursor: not-allowed;
}
`
const rootVars = {
  "--radius": defaultRadius,
  ...theme.shared,
  ...theme.light,
  ...defaultColor.light,
}
const darkVars = {
  ...Object.fromEntries(Object.entries(theme.shared).filter(([, value]) => /^var\(--/.test(value))),
  ...theme.dark,
  ...defaultColor.dark,
}
const consumerCSS = [
  strategy,
  block("@theme inline", theme.mappings),
  block(":root", rootVars),
  block(".dark", darkVars),
  foundation,
].join("\n\n")
// Docs use the consumer 16px root; radii follow the same public variable as
// consumers. Circular controls and deliberate picker geometry stay family-owned.
const docsRoot = { ...rootVars }
docsRoot["--control-radius"] = "var(--radius)"
const previewCSS = [
  ...Object.entries(presets.colors).flatMap(([id, preset]) => [
    block(`body[data-home-color="${id}"]`, preset.light),
    block(`.dark body[data-home-color="${id}"]`, preset.dark),
  ]),
  ...Object.entries(presets.radii).map(([id, preset]) =>
    block(`body[data-home-radius="${id}"]`, {
      "--radius": preset.value,
      "--control-radius": "var(--radius)",
    })
  ),
].join("\n\n")
// One source for custom-color math, copied to the site and the CLI so previews match installs.
const customColorSource =
  "// Generated by scripts/build-theme.mjs from scripts/theme/custom-color.ts; do not edit.\n" +
  fs.readFileSync(path.join(root, "scripts/theme/custom-color.ts"), "utf8")
const outputs = {
  "apps/www/lib/__generated__/custom-color.ts": customColorSource,
  "packages/cli/src/utils/custom-color.generated.ts": customColorSource,
  "apps/www/lib/__generated__/typography.json": JSON.stringify(typography, null, 2) + "\n",
  "packages/cli/src/utils/typography.generated.ts": `// Generated by scripts/build-theme.mjs; do not edit.\nexport const typography = ${JSON.stringify(typography, null, 2)} as const\n`,
  "apps/www/styles/theme.generated.css": `/* Generated by scripts/build-theme.mjs; do not edit. */\n${strategy}\n\n${block(":root", docsRoot)}\n\n${block(".dark", darkVars)}\n\n${previewCSS}\n\n${foundation}`,
  "packages/cli/src/utils/theme.generated.ts": `// Generated by scripts/build-theme.mjs; do not edit.\nexport const themeSchemaVersion = ${theme.schemaVersion}\nexport const themePresets = ${JSON.stringify(presets, null, 2)} as const\nexport const themeInline: Record<string, string> = ${JSON.stringify(theme.mappings, null, 2)}\nexport const themeRoot: Record<string, string> = ${JSON.stringify(rootVars, null, 2)}\nexport const themeDark: Record<string, string> = ${JSON.stringify(darkVars, null, 2)}\nexport const themeStrategy = ${JSON.stringify(strategy)}\nexport const themeFoundation = ${JSON.stringify(foundation)}\nexport const themePickerKeyframes = ${JSON.stringify(pickerKeyframes)}\n`,
  "apps/www/lib/__generated__/theme.json":
    JSON.stringify(
      {
        schemaVersion: theme.schemaVersion,
        css: consumerCSS,
        presets,
        light: rootVars,
        dark: darkVars,
      },
      null,
      2
    ) + "\n",
}
for (const [file, content] of Object.entries(outputs)) {
  const target = path.join(root, file)
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content)
      throw new Error(`Theme output differs: ${file}`)
  } else fs.writeFileSync(target, content)
}
console.log(
  `Theme v${theme.schemaVersion}: ${Object.keys(outputs).length} outputs ${process.argv.includes("--check") ? "verified" : "generated"}`
)

// Read by scripts/build-shadcn-registry.mjs to publish the theme as shadcn registry items.
export const themeParts = {
  mappings: theme.mappings,
  presets,
  defaultRadius,
  rootVars,
  darkVars,
  foundation,
}
