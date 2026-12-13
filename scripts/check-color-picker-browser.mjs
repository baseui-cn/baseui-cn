// Run against the local docs server. AGENT_BROWSER_BIN may point to its JS launcher.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
const binary = process.env.AGENT_BROWSER_BIN ?? "agent-browser"
const session = "baseui-color-picker-qa"
function browser(...args) {
  const command = binary.endsWith(".js") ? process.execPath : binary
  const prefix = binary.endsWith(".js") ? [binary] : []
  const result = JSON.parse(
    execFileSync(command, [...prefix, "--session", session, "--json", ...args], {
      encoding: "utf8",
    })
  )
  assert.ok(result.success, result.error)
  return result.data
}
const evaluate = (code) => browser("eval", code).result
const wait = (code) => browser("wait", "--fn", code)
const press = (key) => browser("press", key)
const popup = '[data-slot="popover-content"]'
const menu = '[data-slot="dropdown-menu-content"]'
const format = `${popup} [data-slot="color-picker-format-trigger"]`
browser(
  "open",
  process.env.COLOR_PICKER_TEST_URL ?? "http://127.0.0.1:3431/docs/components/color-picker"
)
wait('document.querySelectorAll("[data-slot=color-picker-trigger]").length >= 3')
browser("find", "role", "button", "click", "--name", "Workspace settings", "--exact")
wait('!!document.querySelector("[data-slot=dialog-content]")')
browser("click", '[data-slot="dialog-content"] [data-slot="color-picker-trigger"]')
wait(`!!document.querySelector('${popup}')`)
browser("focus", format)
press("Enter")
wait(`!!document.querySelector('${menu}')`)
assert.equal(
  evaluate(`getComputedStyle(document.querySelector('${menu}').parentElement).zIndex`),
  "60"
)
assert.ok(
  evaluate(
    `(() => { const m = document.querySelector('${menu}'); const r = m.getBoundingClientRect(); return m.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) })()`
  ),
  "Format menu must receive pointer hits above dialog and popover"
)
press("Home")
press("ArrowDown")
press("Enter")
wait(`!document.querySelector('${menu}')`)
assert.ok(evaluate(`document.querySelector('${format}').textContent.includes('RGB')`))
assert.equal(
  evaluate(`document.querySelector('${popup} input[data-channel=red]').getAttribute('aria-label')`),
  "Red"
)
assert.ok(
  evaluate(`(() => {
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
browser("focus", `${popup} input[data-channel=red]`)
const before = Number(evaluate(`document.querySelector('${popup} input[data-channel=red]').value`))
press("ArrowUp")
assert.equal(
  Number(evaluate(`document.querySelector('${popup} input[data-channel=red]').value`)),
  before + 1
)
// Editing Escape reverts without closing the popup.
browser("fill", `${popup} input[data-channel=red]`, "99")
press("Escape")
assert.equal(
  Number(evaluate(`document.querySelector('${popup} input[data-channel=red]').value`)),
  before + 1
)
assert.ok(evaluate(`!!document.querySelector('${popup}')`))
browser("click", format)
press("Escape")
wait(`!document.querySelector('${menu}')`)
assert.ok(
  evaluate(`document.activeElement.matches('${format}')`),
  "Menu Escape restores format trigger focus"
)
assert.ok(
  evaluate(
    `!!document.querySelector('${popup}') && !!document.querySelector('[data-slot=dialog-content]')`
  )
)
press("Escape")
wait(`!document.querySelector('${popup}')`)
assert.ok(
  evaluate(
    `document.activeElement.matches('[data-slot=dialog-content] [data-slot=color-picker-trigger]')`
  ),
  "Picker Escape restores project accent focus"
)
assert.ok(evaluate(`!!document.querySelector('[data-slot=dialog-content]')`))
press("Escape")
wait(`!document.querySelector('[data-slot=dialog-content]')`)
assert.equal(evaluate("document.activeElement.textContent.trim()"), "Workspace settings")
console.log(
  "PASS dialog > picker > format menu stacking, pointer hits, keyboard selection, numeric stepping, edit revert, three Escape/focus layers"
)
const input = 'input[aria-label="Drawing surface"]'
browser("fill", input, "tomato")
press("Enter")
assert.equal(evaluate(`document.querySelector('${input}').value`), "#FF6347")
browser("fill", input, "not-a-color")
press("Enter")
assert.equal(evaluate(`document.querySelector('${input}').value`), "#FF6347")
browser("fill", input, "#123456")
press("Escape")
assert.equal(evaluate(`document.querySelector('${input}').value`), "#FF6347")
press("Alt+ArrowDown")
wait(`!!document.querySelector('${popup}')`)
// Popup focus is contained in both directions.
evaluate(
  `(() => { const items = Array.from(document.querySelector('${popup}').querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')); items.at(-1).focus(); })()`
)
press("Tab")
assert.ok(evaluate(`document.activeElement === document.querySelector('${popup} [role=slider]')`))
press("Shift+Tab")
assert.ok(
  evaluate(`document.activeElement === document.querySelector('${popup} input[data-channel=hex]')`)
)
press("Escape")
wait(`!document.querySelector('${popup}')`)
console.log(
  "PASS editable CSS color commit, invalid fallback, Escape revert, Alt+Down, Tab and Shift+Tab cycle"
)
const swatches = '[data-slot="color-picker-swatches"]'
browser("focus", swatches)
press("End")
press("Enter")
assert.ok(
  evaluate(
    `document.querySelector('${swatches} [role=option]:last-child').getAttribute('aria-selected') === 'true'`
  )
)
press("Home")
press("Space")
assert.ok(
  evaluate(
    `document.querySelector('${swatches} [role=option]:first-child').getAttribute('aria-selected') === 'true'`
  )
)
console.log("PASS preset Home/End navigation and Enter/Space selection")
// Check the color surface geometry against both radius settings on a phone-sized viewport.
browser("set", "viewport", "390", "844")
browser("find", "role", "button", "click", "--name", "Workspace accent")
wait(`!!document.querySelector('${popup}')`)
for (const radius of ["0px", "8px"]) {
  evaluate(`document.querySelector('${popup}').style.setProperty('--control-radius', '${radius}')`)
  assert.equal(
    evaluate(
      `getComputedStyle(document.querySelector('${popup} [data-slot=color-picker-area]')).borderRadius`
    ),
    radius
  )
  assert.ok(
    evaluate(
      `(() => { const r = document.querySelector('${popup}').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth })()`
    ),
    "Popup fits narrow viewport"
  )
}
const audit = browser("a11y", "--selector", popup, "--tags", "wcag2a,wcag2aa")
assert.equal(audit.counts.violations, 0)
press("Escape")
browser("set", "viewport", "1280", "900")
browser("find", "role", "button", "click", "--name", "Restore default", "--exact")
assert.ok(
  evaluate(
    `Array.from(document.querySelectorAll('[data-slot=color-picker-trigger]')).some(el => el.textContent.includes('#2563EB'))`
  )
)
console.log(
  "PASS Sharp/Rounded radius tokens, 390px viewport fit, WCAG A/AA automated audit, controlled reset"
)

console.log("Color Picker browser interaction checks passed")

// Design review workflows: bounded specimens, banner alpha, a contrast pair, mixer, labels, and CSS export.
wait('document.querySelectorAll("[data-color-picker-demo]").length === 9')
assert.ok(
  evaluate(`Array.from(document.querySelectorAll('[data-color-picker-demo]')).every(el => {
  const bounds = el.getBoundingClientRect(); const parent = el.parentElement.getBoundingClientRect();
  return bounds.width <= 448 && Math.abs(bounds.left + bounds.width / 2 - parent.left - parent.width / 2) <= 2;
})`),
  "Demo content is bounded and centered without changing documentation frames"
)
browser("click", '[data-color-picker-demo="banner"] [data-slot="color-picker-trigger"]')
wait(`!!document.querySelector('${popup}')`)
browser("focus", `${popup} [role=slider][data-channel=alpha]`)
press("Home")
assert.equal(
  evaluate(
    `document.querySelector('${popup} [role=slider][data-channel=alpha]').getAttribute('aria-valuenow')`
  ),
  "0"
)
assert.ok(
  evaluate(
    `getComputedStyle(document.querySelector('[data-banner-overlay]')).backgroundColor.endsWith(', 0)')`
  )
)
press("End")
assert.equal(
  evaluate(
    `document.querySelector('${popup} [role=slider][data-channel=alpha]').getAttribute('aria-valuenow')`
  ),
  "100"
)
press("Escape")
wait(`!document.querySelector('${popup}')`)
const contrast = '[data-color-picker-demo="contrast"]'
const ratio = evaluate(`document.querySelector('${contrast} [data-contrast-ratio]').textContent`)
browser("find", "role", "button", "click", "--name", "Swap text and background colors", "--exact")
assert.equal(
  evaluate(`document.querySelector('${contrast} [data-contrast-ratio]').textContent`),
  ratio
)
assert.ok(
  evaluate(
    `document.querySelector('${contrast} [data-slot=color-picker-trigger]').textContent.includes('#DBEAFE')`
  )
)
browser("click", `${contrast} [data-slot=color-picker-trigger]`)
wait(`!!document.querySelector('${popup}')`)
browser("fill", `${popup} input[data-channel=hex]`, "1e3a8a")
press("Enter")
press("Escape")
wait(`!document.querySelector('${popup}')`)
assert.equal(
  evaluate(`document.querySelector('${contrast} [data-contrast-ratio]').textContent`),
  "1.00:1"
)
assert.equal(
  evaluate(`document.querySelectorAll('${contrast} [data-variant=destructive]').length`),
  3
)
const mixer = '[data-color-picker-demo="mixer"]'
browser("focus", `${mixer} [role=slider][data-channel=red]`)
press("ArrowRight")
assert.equal(evaluate(`document.querySelector('${mixer} input[data-channel=red]').value`), "83")
browser("fill", `${mixer} input[data-channel=green]`, "200")
press("Enter")
assert.equal(
  evaluate(
    `document.querySelector('${mixer} [role=slider][data-channel=green]').getAttribute('aria-valuenow')`
  ),
  "200"
)
const label = '[data-color-picker-demo="label"]'
browser("fill", `${label} input`, "Ready for review")
assert.equal(
  evaluate(`document.querySelector('${label} [data-label-preview]').textContent`),
  "Ready for review"
)
browser("click", `${label} [role=option][aria-label=Blue]`)
assert.equal(
  evaluate(
    `document.querySelector('${label} [role=option][aria-label=Blue]').getAttribute('aria-selected')`
  ),
  "true"
)
browser("click", `${label} [data-slot=color-picker-trigger]`)
wait(`!!document.querySelector('${popup}')`)
press("Escape")
wait(`!document.querySelector('${popup}')`)
assert.ok(evaluate(`document.activeElement.matches('${label} [data-slot=color-picker-trigger]')`))
const scale = '[data-color-picker-demo="scale"]'
browser("fill", `${scale} input`, "#16a34a")
press("Enter")
assert.ok(
  evaluate(
    `document.querySelector('${scale} [data-brand-css]').textContent.includes('--brand-500: #16a34a;')`
  )
)
assert.equal(
  evaluate(
    `document.querySelector('${scale} [data-brand-css]').textContent.match(/--brand-/g).length`
  ),
  11
)
evaluate(`(() => {
  const write = navigator.clipboard.writeText.bind(navigator.clipboard);
  window.__brandCssWrites = [];
  navigator.clipboard.writeText = async text => { await write(text); window.__brandCssWrites.push(text); };
})()`)
browser("find", "role", "button", "click", "--name", "Copy CSS", "--exact")
wait(`document.querySelector('${scale} [data-brand-copy-status]').textContent.length > 0`)
assert.equal(
  evaluate(`document.querySelector('${scale} [data-brand-copy-status]').textContent`),
  "CSS copied"
)
assert.ok(evaluate(`window.__brandCssWrites.at(-1).includes('--brand-500: #16a34a;')`))
console.log(
  "PASS centered demos, live banner opacity, contrast swap and failures, RGB mixer, label naming/custom color, 11-shade CSS export"
)
for (const width of [390, 320]) {
  browser("set", "viewport", String(width), "844")
  assert.ok(
    evaluate(`document.documentElement.scrollWidth <= innerWidth`),
    `No page overflow at ${width}px`
  )
  assert.ok(
    evaluate(
      `Array.from(document.querySelectorAll('[data-color-picker-demo]')).every(el => el.scrollWidth <= el.clientWidth + 1)`
    ),
    `No specimen overflow at ${width}px`
  )
}
browser("set", "viewport", "1280", "900")
console.log("PASS responsive reviewed demos at 390px and 320px")

for (const width of [1280, 768, 390, 320]) {
  browser("set", "viewport", String(width), "900")
  const boxes = evaluate(`Array.from(document.querySelectorAll('[data-brand-swatch]')).map(el => {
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
    evaluate(
      `document.querySelector('[data-color-picker-demo=scale]').scrollWidth <= document.querySelector('[data-color-picker-demo=scale]').clientWidth + 1`
    )
  )
  console.log(
    `PASS ${width}px brand swatch boxes: ${JSON.stringify(boxes.map((box) => [box.width, box.height]))}`
  )
}
assert.ok(
  evaluate(
    `document.querySelector('.docs-prose').lastElementChild.querySelector('a[href="https://reui.io/"]') !== null`
  ),
  "Final documentation paragraph contains linked reui credit"
)
browser("set", "viewport", "1280", "900")
