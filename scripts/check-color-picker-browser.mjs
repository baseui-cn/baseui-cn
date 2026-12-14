// Run against the local docs server (`next build && next start`):
//   COLOR_PICKER_TEST_URL=http://127.0.0.1:3431/docs/components/color-picker node scripts/check-color-picker-browser.mjs
// PLAYWRIGHT_MODULE and CHROME_PATH can reuse an existing browser install.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import fs from "node:fs/promises"
import { pathToFileURL } from "node:url"

const modulePath = process.env.PLAYWRIGHT_MODULE
const playwright = await import(
  modulePath?.startsWith("/") ? pathToFileURL(modulePath).href : (modulePath ?? "playwright")
)
const chromium = playwright.chromium ?? playwright.default.chromium
const instance = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
})
const context = await instance.newContext({ viewport: { width: 1280, height: 900 } })
await context.grantPermissions(["clipboard-read", "clipboard-write"])
const page = await context.newPage()
const axeSource = await fs.readFile(
  createRequire(new URL("../apps/www/package.json", import.meta.url)).resolve(
    "axe-core/axe.min.js"
  ),
  "utf8"
)

/* A small command set, so each step reads as one line below. */
async function browser(command, ...args) {
  switch (command) {
    case "open":
      return page.goto(args[0], { waitUntil: "networkidle" })
    case "click":
      return page.locator(args[0]).first().click()
    case "focus":
      return page.locator(args[0]).first().focus()
    case "fill":
      return page.locator(args[0]).first().fill(args[1])
    case "set":
      return page.setViewportSize({ width: Number(args[1]), height: Number(args[2]) })
    case "find": {
      const [, role, action, , name, exact] = args
      assert.equal(action, "click")
      return page
        .getByRole(role, { name, exact: exact === "--exact" })
        .first()
        .click()
    }
    case "a11y": {
      const selector = args[1]
      const tags = args[3].split(",")
      await page.addScriptTag({ content: axeSource })
      const result = await page.evaluate(
        ([selector, tags]) => window.axe.run(selector, { runOnly: { type: "tag", values: tags } }),
        [selector, tags]
      )
      for (const violation of result.violations) console.log("axe:", violation.id, violation.help)
      return { counts: { violations: result.violations.length } }
    }
    default:
      throw new Error(`Unknown command ${command}`)
  }
}
const evaluate = (code) => page.evaluate(code)
const wait = (code) => page.waitForFunction(code, undefined, { timeout: 10000 })
const press = (key) => page.keyboard.press(key)
const popup = '[data-slot="popover-content"]'
const menu = '[data-slot="dropdown-menu-content"]'
const format = `${popup} [data-slot="color-picker-format-trigger"]`
await browser(
  "open",
  process.env.COLOR_PICKER_TEST_URL ?? "http://127.0.0.1:3431/docs/components/color-picker"
)
await wait('document.querySelectorAll("[data-slot=color-picker-trigger]").length >= 3')
await browser("find", "role", "button", "click", "--name", "Workspace settings", "--exact")
await wait('!!document.querySelector("[data-slot=dialog-content]")')
await browser("click", '[data-slot="dialog-content"] [data-slot="color-picker-trigger"]')
await wait(`!!document.querySelector('${popup}')`)
await browser("focus", format)
await press("Enter")
await wait(`!!document.querySelector('${menu}')`)
assert.equal(
  await evaluate(`getComputedStyle(document.querySelector('${menu}').parentElement).zIndex`),
  "60"
)
assert.ok(
  await evaluate(
    `(() => { const m = document.querySelector('${menu}'); const r = m.getBoundingClientRect(); return m.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) })()`
  ),
  "Format menu must receive pointer hits above dialog and popover"
)
/* The menu focuses itself once open; keys sent before that are lost. */
await wait(`document.querySelector('${menu}')?.contains(document.activeElement)`)
await press("Home")
await wait(`document.activeElement?.textContent.includes('HEX')`)
await press("ArrowDown")
await wait(`document.activeElement?.textContent.includes('RGB')`)
await press("Enter")
await wait(`!document.querySelector('${menu}')`)
await wait(`document.querySelector('${format}').textContent.includes('RGB')`)
assert.equal(
  await evaluate(
    `document.querySelector('${popup} input[data-channel=red]').getAttribute('aria-label')`
  ),
  "Red"
)
assert.ok(
  await evaluate(`(() => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  return Array.from(document.querySelectorAll('${popup} input[data-channel]')).every(input => {
    const style = getComputedStyle(input);
    context.font = style.fontSize + ' ' + style.fontFamily;
    const available = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    return available >= context.measureText('255').width;
  });
})()`),
  "RGB channel values must fit without double input padding"
)
await browser("focus", `${popup} input[data-channel=red]`)
const before = Number(
  await evaluate(`document.querySelector('${popup} input[data-channel=red]').value`)
)
await press("ArrowUp")
assert.equal(
  Number(await evaluate(`document.querySelector('${popup} input[data-channel=red]').value`)),
  before + 1
)
// Editing Escape reverts without closing the popup.
await browser("fill", `${popup} input[data-channel=red]`, "99")
await press("Escape")
assert.equal(
  Number(await evaluate(`document.querySelector('${popup} input[data-channel=red]').value`)),
  before + 1
)
assert.ok(await evaluate(`!!document.querySelector('${popup}')`))
await browser("click", format)
await wait(`document.querySelector('${menu}')?.contains(document.activeElement)`)
await press("Escape")
await wait(`!document.querySelector('${menu}')`)
/* Menu Escape restores format trigger focus. */
await wait(`document.activeElement?.matches('${format}')`)
assert.ok(
  await evaluate(
    `!!document.querySelector('${popup}') && !!document.querySelector('[data-slot=dialog-content]')`
  )
)
await press("Escape")
await wait(`!document.querySelector('${popup}')`)
/* Picker Escape restores project accent focus. */
await wait(
  `document.activeElement?.matches('[data-slot=dialog-content] [data-slot=color-picker-trigger]')`
)
assert.ok(await evaluate(`!!document.querySelector('[data-slot=dialog-content]')`))
await press("Escape")
await wait(`!document.querySelector('[data-slot=dialog-content]')`)
assert.equal(await evaluate("document.activeElement.textContent.trim()"), "Workspace settings")
console.log(
  "PASS dialog > picker > format menu stacking, pointer hits, keyboard selection, numeric stepping, edit revert, three Escape/focus layers"
)
const input = 'input[aria-label="Drawing surface"]'
await browser("fill", input, "tomato")
await press("Enter")
assert.equal(await evaluate(`document.querySelector('${input}').value`), "#FF6347")
await browser("fill", input, "not-a-color")
await press("Enter")
assert.equal(await evaluate(`document.querySelector('${input}').value`), "#FF6347")
await browser("fill", input, "#123456")
await press("Escape")
assert.equal(await evaluate(`document.querySelector('${input}').value`), "#FF6347")
await press("Alt+ArrowDown")
await wait(`!!document.querySelector('${popup}')`)
// Popup focus is contained in both directions.
await evaluate(
  `(() => { const items = Array.from(document.querySelector('${popup}').querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')); items.at(-1).focus(); })()`
)
await press("Tab")
assert.ok(
  await evaluate(`document.activeElement === document.querySelector('${popup} [role=slider]')`)
)
await press("Shift+Tab")
assert.ok(
  await evaluate(
    `document.activeElement === document.querySelector('${popup} input[data-channel=hex]')`
  )
)
await press("Escape")
await wait(`!document.querySelector('${popup}')`)
console.log(
  "PASS editable CSS color commit, invalid fallback, Escape revert, Alt+Down, Tab and Shift+Tab cycle"
)
const swatches = '[data-slot="color-picker-swatches"]'
await browser("focus", swatches)
await press("End")
await press("Enter")
assert.ok(
  await evaluate(
    `document.querySelector('${swatches} [role=option]:last-child').getAttribute('aria-selected') === 'true'`
  )
)
await press("Home")
await press("Space")
assert.ok(
  await evaluate(
    `document.querySelector('${swatches} [role=option]:first-child').getAttribute('aria-selected') === 'true'`
  )
)
console.log("PASS preset Home/End navigation and Enter/Space selection")
// Check the color surface geometry against both radius settings on a phone-sized viewport.
await browser("set", "viewport", "390", "844")
await browser("find", "role", "button", "click", "--name", "Workspace accent")
await wait(`!!document.querySelector('${popup}')`)
for (const radius of ["0px", "8px"]) {
  await evaluate(`document.querySelector('${popup}').style.setProperty('--radius', '${radius}')`)
  assert.equal(
    await evaluate(
      `getComputedStyle(document.querySelector('${popup} [data-slot=color-picker-area]')).borderRadius`
    ),
    radius
  )
  assert.ok(
    await evaluate(
      `(() => { const r = document.querySelector('${popup}').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth })()`
    ),
    "Popup fits narrow viewport"
  )
}
const audit = await browser("a11y", "--selector", popup, "--tags", "wcag2a,wcag2aa")
assert.equal(audit.counts.violations, 0)
await press("Escape")
await browser("set", "viewport", "1280", "900")
await browser("find", "role", "button", "click", "--name", "Restore default", "--exact")
assert.ok(
  await evaluate(
    `Array.from(document.querySelectorAll('[data-slot=color-picker-trigger]')).some(el => el.textContent.includes('#2563EB'))`
  )
)
console.log(
  "PASS Sharp/Rounded radius tokens, 390px viewport fit, WCAG A/AA automated audit, controlled reset"
)

console.log("Color Picker browser interaction checks passed")

// Design review workflows: bounded specimens, banner alpha, a contrast pair, mixer, labels, and CSS export.
await wait('document.querySelectorAll("[data-color-picker-demo]").length === 9')
assert.ok(
  await evaluate(`Array.from(document.querySelectorAll('[data-color-picker-demo]')).every(el => {
  const bounds = el.getBoundingClientRect(); const parent = el.parentElement.getBoundingClientRect();
  return bounds.width <= 448 && Math.abs(bounds.left + bounds.width / 2 - parent.left - parent.width / 2) <= 2;
})`),
  "Demo content is bounded and centered without changing documentation frames"
)
await browser("click", '[data-color-picker-demo="banner"] [data-slot="color-picker-trigger"]')
await wait(`!!document.querySelector('${popup}')`)
await browser("focus", `${popup} [role=slider][data-channel=alpha]`)
await press("Home")
assert.equal(
  await evaluate(
    `document.querySelector('${popup} [role=slider][data-channel=alpha]').getAttribute('aria-valuenow')`
  ),
  "0"
)
assert.ok(
  await evaluate(
    `getComputedStyle(document.querySelector('[data-banner-overlay]')).backgroundColor.endsWith(', 0)')`
  )
)
await press("End")
assert.equal(
  await evaluate(
    `document.querySelector('${popup} [role=slider][data-channel=alpha]').getAttribute('aria-valuenow')`
  ),
  "100"
)
await press("Escape")
await wait(`!document.querySelector('${popup}')`)
const contrast = '[data-color-picker-demo="contrast"]'
const ratio = await evaluate(
  `document.querySelector('${contrast} [data-contrast-ratio]').textContent`
)
await browser(
  "find",
  "role",
  "button",
  "click",
  "--name",
  "Swap text and background colors",
  "--exact"
)
assert.equal(
  await evaluate(`document.querySelector('${contrast} [data-contrast-ratio]').textContent`),
  ratio
)
assert.ok(
  await evaluate(
    `document.querySelector('${contrast} [data-slot=color-picker-trigger]').textContent.includes('#DBEAFE')`
  )
)
await browser("click", `${contrast} [data-slot=color-picker-trigger]`)
await wait(`!!document.querySelector('${popup}')`)
await browser("fill", `${popup} input[data-channel=hex]`, "1e3a8a")
await press("Enter")
await press("Escape")
await wait(`!document.querySelector('${popup}')`)
assert.equal(
  await evaluate(`document.querySelector('${contrast} [data-contrast-ratio]').textContent`),
  "1.00:1"
)
assert.equal(
  await evaluate(`document.querySelectorAll('${contrast} [data-variant=destructive]').length`),
  3
)
const mixer = '[data-color-picker-demo="mixer"]'
await browser("focus", `${mixer} [role=slider][data-channel=red]`)
await press("ArrowRight")
assert.equal(
  await evaluate(`document.querySelector('${mixer} input[data-channel=red]').value`),
  "83"
)
await browser("fill", `${mixer} input[data-channel=green]`, "200")
await press("Enter")
assert.equal(
  await evaluate(
    `document.querySelector('${mixer} [role=slider][data-channel=green]').getAttribute('aria-valuenow')`
  ),
  "200"
)
const label = '[data-color-picker-demo="label"]'
await browser("fill", `${label} input`, "Ready for review")
assert.equal(
  await evaluate(`document.querySelector('${label} [data-label-preview]').textContent`),
  "Ready for review"
)
await browser("click", `${label} [role=option][aria-label=Blue]`)
assert.equal(
  await evaluate(
    `document.querySelector('${label} [role=option][aria-label=Blue]').getAttribute('aria-selected')`
  ),
  "true"
)
await browser("click", `${label} [data-slot=color-picker-trigger]`)
await wait(`!!document.querySelector('${popup}')`)
await press("Escape")
await wait(`!document.querySelector('${popup}')`)
await wait(`document.activeElement?.matches('${label} [data-slot=color-picker-trigger]')`)
const scale = '[data-color-picker-demo="scale"]'
await browser("fill", `${scale} input`, "#16a34a")
await press("Enter")
assert.ok(
  await evaluate(
    `document.querySelector('${scale} [data-brand-css]').textContent.includes('--brand-500: #16a34a;')`
  )
)
assert.equal(
  await evaluate(
    `document.querySelector('${scale} [data-brand-css]').textContent.match(/--brand-/g).length`
  ),
  11
)
await evaluate(`(() => {
  const write = navigator.clipboard.writeText.bind(navigator.clipboard);
  window.__brandCssWrites = [];
  navigator.clipboard.writeText = async text => { await write(text); window.__brandCssWrites.push(text); };
})()`)
await browser("find", "role", "button", "click", "--name", "Copy CSS", "--exact")
await wait(`document.querySelector('${scale} [data-brand-copy-status]').textContent.length > 0`)
assert.equal(
  await evaluate(`document.querySelector('${scale} [data-brand-copy-status]').textContent`),
  "CSS copied"
)
assert.ok(await evaluate(`window.__brandCssWrites.at(-1).includes('--brand-500: #16a34a;')`))
console.log(
  "PASS centered demos, live banner opacity, contrast swap and failures, RGB mixer, label naming/custom color, 11-shade CSS export"
)
for (const width of [390, 320]) {
  await browser("set", "viewport", String(width), "844")
  assert.ok(
    await evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    `No page overflow at ${width}px`
  )
  assert.ok(
    await evaluate(
      `Array.from(document.querySelectorAll('[data-color-picker-demo]')).every(el => el.scrollWidth <= el.clientWidth + 1)`
    ),
    `No specimen overflow at ${width}px`
  )
}
await browser("set", "viewport", "1280", "900")
console.log("PASS responsive reviewed demos at 390px and 320px")

for (const width of [1280, 768, 390, 320]) {
  await browser("set", "viewport", String(width), "900")
  const boxes =
    await evaluate(`Array.from(document.querySelectorAll('[data-brand-swatch]')).map(el => {
    const box = el.getBoundingClientRect();
    const label = el.nextElementSibling.getBoundingClientRect();
    return { width: box.width, height: box.height, labelBelow: label.top >= box.bottom };
  })`)
  assert.equal(boxes.length, 11)
  assert.ok(
    boxes.every((box) => Math.abs(box.width - box.height) < 0.05 && box.labelBelow),
    `All 11 brand swatches are square with separate labels at ${width}px`
  )
  assert.ok(
    await evaluate(
      `document.querySelector('[data-color-picker-demo=scale]').scrollWidth <= document.querySelector('[data-color-picker-demo=scale]').clientWidth + 1`
    )
  )
  console.log(
    `PASS ${width}px brand swatch boxes: ${JSON.stringify(boxes.map((box) => [box.width, box.height]))}`
  )
}
assert.ok(
  await evaluate(
    `document.querySelector('.docs-prose').lastElementChild.querySelector('a[href="https://reui.io/"]') !== null`
  ),
  "Final documentation paragraph contains linked reui credit"
)
await browser("set", "viewport", "1280", "900")

await instance.close()
