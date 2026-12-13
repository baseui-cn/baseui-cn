// Verify color conversion contracts and the actual bundled CLI installation path.
import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"
import ts from "typescript"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const source = await fs.readFile(path.join(root, "apps/www/components/ui/color-picker.tsx"), "utf8")
const requireFromApp = createRequire(path.join(root, "apps/www/package.json"))
// Helpers are tested without a DOM. UI imports aren't invoked in these tests.
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText
const module = { exports: {} }
const load = (id) =>
  id.startsWith("@/") ? (id === "@/lib/utils" ? { cn: () => "" } : {}) : requireFromApp(id)
new Function("require", "module", "exports", compiled)(load, module, module.exports)
const { parseColor, formatColor, getContrastRatio, isColorInSrgb } = module.exports
const hex = (value) => formatColor(assertColor(value), "hex")
function assertColor(value) {
  const result = parseColor(value)
  assert.ok(result, `Expected color: ${value}`)
  return result
}
for (const [input, output] of [
  ["#0af", "#00aaff"],
  ["#f008", "#ff000088"],
  ["tomato", "#ff6347"],
  ["rgb(255 0 0 / 50%)", "#ff000080"],
  ["hsl(120 100% 50%)", "#00ff00"],
  ["hsb(240 100% 100%)", "#0000ff"],
  ["oklch(100% 0 0)", "#ffffff"],
])
  assert.equal(hex(input), output)
for (const input of [null, "", "#zzzzzz", "garbage", "var(--accent)", "currentColor", "inherit"])
  assert.equal(parseColor(input), null, `Reject unresolved or invalid color: ${input}`)
assert.equal(getContrastRatio("#000", "#fff"), 21)
assert.equal(getContrastRatio("#fff", "#fff"), 1)
assert.equal(getContrastRatio("invalid", "#fff"), null)
assert.ok(isColorInSrgb(assertColor("#2563eb")))
for (const format of ["hex", "rgb", "hsl", "hsb", "oklch"])
  assert.ok(parseColor(formatColor(assertColor("#2563eb80"), format)), `${format} round trip`)
console.log("PASS CSS parsing, alpha, format round trips, invalid values, contrast, gamut")

const fixture = await fs.mkdtemp(path.join(os.tmpdir(), "baseui-color-picker-"))
await fs.mkdir(path.join(fixture, "bin"))
await fs.writeFile(
  path.join(fixture, "package.json"),
  '{"name":"color-picker-consumer","private":true}'
)
await fs.writeFile(
  path.join(fixture, "bin/npm"),
  '#!/bin/sh\nprintf "%s\\n" "$@" >> dependencies.txt\n',
  { mode: 0o755 }
)
const offline = path.join(fixture, "offline.cjs")
await fs.writeFile(
  offline,
  'global.fetch = async () => { throw new Error("Use bundled registry") }'
)
const run = (args) =>
  execFileSync(
    process.execPath,
    ["--require", offline, path.join(root, "packages/cli/dist/index.js"), ...args],
    {
      cwd: fixture,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, PATH: path.join(fixture, "bin") + path.delimiter + process.env.PATH },
    }
  )
run(["init", "-y", "--css", "globals.css"])
run(["add", "input-group", "-y"])
const shared = path.join(fixture, "styles/text-control.styles.css")
await fs.appendFile(shared, "\n/* Consumer customization. */\n")
const customized = await fs.readFile(shared, "utf8")
run(["add", "color-picker", "-y"])
for (const name of [
  "color-picker",
  "button",
  "dropdown-menu",
  "input-group",
  "input",
  "textarea",
  "popover",
  "separator",
  "spinner",
])
  assert.ok(
    (await fs.stat(path.join(fixture, "components/ui", `${name}.tsx`))).isFile(),
    `Installs ${name}`
  )
for (const name of ["color-picker", "button", "text-control", "overlay"])
  assert.ok(
    (await fs.stat(path.join(fixture, "styles", `${name}.styles.css`))).isFile(),
    `Installs ${name} stylesheet`
  )
assert.equal(await fs.readFile(shared, "utf8"), customized)
const installed = await fs.readFile(path.join(fixture, "components/ui/color-picker.tsx"), "utf8")
assert.ok(installed.includes("@/styles/color-picker.styles.css"))
assert.ok(!/style-(vega|nova|maia|lyra|mira|luma|rhea|sera):/i.test(installed))
run(["add", "color-picker", "-y"])
assert.equal(await fs.readFile(shared, "utf8"), customized)
const dependencies = await fs.readFile(path.join(fixture, "dependencies.txt"), "utf8")
for (const dependency of [
  "@base-ui/react",
  "lucide-react",
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
])
  assert.ok(dependencies.includes(dependency), `Installer requests ${dependency}`)
console.log(
  "PASS bundled CLI install, all transitive sources/styles/dependencies, repeat install, consumer CSS preservation"
)
console.log(`Fixture: ${fixture} (package-manager execution stubbed; no network install)`)
