// Verifies the core baseui-cn promise in a real browser: overlays composed inside
// each other keep working. Run against `next build && next start`:
//   OVERLAY_ORIGIN=http://127.0.0.1:3142 node scripts/check-overlay-composition-browser.mjs
// PLAYWRIGHT_MODULE and CHROME_PATH can reuse an existing browser install.
import assert from "node:assert/strict"
import { pathToFileURL } from "node:url"

const modulePath = process.env.PLAYWRIGHT_MODULE
const playwright = await import(
  modulePath?.startsWith("/") ? pathToFileURL(modulePath).href : (modulePath ?? "playwright")
)
// OVERLAY_BROWSER=webkit runs the same checks in Safari's engine.
const browserName = process.env.OVERLAY_BROWSER ?? "chromium"
const browserType = playwright[browserName] ?? playwright.default[browserName]
const origin = process.env.OVERLAY_ORIGIN ?? "http://127.0.0.1:3142"
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "Local QA only")

const browser = await browserType.launch({
  headless: true,
  ...(process.env.CHROME_PATH && browserName === "chromium"
    ? { executablePath: process.env.CHROME_PATH }
    : {}),
})
console.log(`Browser: ${browserName}`)

const failures = []
async function check(name, fn) {
  try {
    await fn()
    console.log("PASS", name)
  } catch (error) {
    failures.push(name)
    console.error("FAIL", name)
    console.error(error)
  }
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const pageErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  await page.goto(`${origin}/docs/components/drawer`, { waitUntil: "networkidle" })

  await check("Select inside Drawer opens, selects and keeps the Drawer open", async () => {
    await page.getByRole("button", { name: "Drawer + Select", exact: true }).first().click()
    const drawer = page.getByRole("dialog", { name: "Settings" })
    await drawer.waitFor()
    await drawer.getByRole("combobox").click()
    await page.getByRole("option", { name: "Dark" }).click()
    await page.getByRole("listbox").waitFor({ state: "detached" })
    assert.match(await drawer.getByRole("combobox").innerText(), /dark/i)
    assert.ok(await drawer.isVisible(), "Drawer closed after choosing an option")
    await page.keyboard.press("Escape")
    await drawer.waitFor({ state: "detached" })
  })

  await check("Closing a toast inside a Drawer keeps the Drawer open", async () => {
    await page.getByRole("button", { name: "Open drawer", exact: true }).first().click()
    const drawer = page.getByRole("dialog", { name: "Edit profile" })
    await drawer.waitFor()
    await drawer.getByRole("button", { name: "Save changes" }).click()
    const toast = page.getByText("Profile updated")
    await toast.waitFor()
    const toastRoot = page.locator('[role="dialog"][aria-modal="false"]', { has: toast }).first()
    // Base UI hides the close button from assistive tech until the stack is expanded.
    await toastRoot.hover()
    await toastRoot.getByRole("button", { name: "Close" }).click()
    await toast.waitFor({ state: "detached" })
    assert.ok(await drawer.isVisible(), "Drawer closed when the toast was dismissed")
    await page.keyboard.press("Escape")
    await drawer.waitFor({ state: "detached" })
  })

  await check("Controls and text inside a Drawer respond to the mouse", async () => {
    await page.getByRole("button", { name: "Open Drawer", exact: true }).first().click()
    const drawer = page.getByRole("dialog", { name: "Settings" })
    await drawer.waitFor()
    for (const role of ["checkbox", "switch"]) {
      const control = drawer.getByRole(role)
      const before = await control.getAttribute("aria-checked")
      await control.click()
      assert.notEqual(await control.getAttribute("aria-checked"), before, `${role} ignored a click`)
    }
    const text = await drawer.getByText("Manage your preferences below.").boundingBox()
    await page.mouse.move(text.x + 2, text.y + text.height / 2)
    await page.mouse.down()
    await page.mouse.move(text.x + 120, text.y + text.height / 2, { steps: 6 })
    assert.equal(
      await page.locator('[data-slot="drawer-content"]').getAttribute("data-swiping"),
      null,
      "Selecting text dragged the drawer"
    )
    await page.mouse.up()
    assert.match(await page.evaluate(() => getSelection().toString()), /Manage/)
    await page.keyboard.press("Escape")
    await drawer.waitFor({ state: "detached" })
  })

  await check("Dragging the Drawer handle with the mouse closes it", async () => {
    await page.getByRole("button", { name: "Open bottom sheet", exact: true }).first().click()
    const drawer = page.getByRole("dialog", { name: "Bottom sheet" })
    await drawer.waitFor()
    await page.waitForTimeout(400)
    const handle = await page.locator('[data-slot="drawer-handle"]').boundingBox()
    const x = handle.x + handle.width / 2
    await page.mouse.move(x, handle.y + 2)
    await page.mouse.down()
    await page.mouse.move(x, handle.y + 200, { steps: 10 })
    await page.mouse.up()
    await drawer.waitFor({ state: "detached" })
  })

  await check("Drawer side and swipe direction match", async () => {
    await page.getByRole("button", { name: "Open left", exact: true }).first().click()
    const popup = page.locator('[data-slot="drawer-content"]')
    await popup.waitFor()
    assert.equal(await popup.getAttribute("data-side"), "left")
    assert.equal(await popup.getAttribute("data-swipe-direction"), "left")
    await page.keyboard.press("Escape")
    await popup.waitFor({ state: "detached" })
  })

  await check("A shared setup link opens Create project with its choices", async () => {
    await page.goto(`${origin}/?create&color=rose&radius=sm&pm=pnpm&name=demo-app`, {
      waitUntil: "networkidle",
    })
    const drawer = page.getByRole("dialog", { name: "Create new project" })
    await drawer.waitFor()
    const command = await drawer.getByRole("region", { name: "Setup command" }).innerText()
    assert.match(command, /^pnpm dlx baseui-cn@latest create demo-app /)
    assert.match(command, /--color rose --radius sm/)
    const rose = drawer.getByRole("radio", { name: "Rose" })
    assert.equal(await rose.getAttribute("aria-checked"), "true")
  })

  await check(
    "Setup choices are radio groups driven by arrow keys, and the URL follows",
    async () => {
      const drawer = page.getByRole("dialog", { name: "Create new project" })
      const managers = drawer.getByRole("radiogroup", { name: "Package manager" })
      await managers.getByRole("radio", { name: "pnpm" }).focus()
      await page.keyboard.press("ArrowRight")
      const yarn = managers.getByRole("radio", { name: "yarn" })
      await page.waitForFunction(() => document.activeElement?.textContent === "yarn")
      assert.equal(await yarn.getAttribute("aria-checked"), "true")
      assert.match(page.url(), /pm=yarn/)
      await page.keyboard.press("Escape")
      await drawer.waitFor({ state: "detached" })
      assert.equal(new URL(page.url()).search, "", "Closing the dialog clears the setup query")
    }
  )

  await check("Create project fields lay out and respond to clicks", async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`${origin}/?create`, { waitUntil: "networkidle" })
    const drawer = page.getByRole("dialog", { name: "Create new project" })
    await drawer.waitFor()
    for (const name of ["Project", "Structure", "Package manager", "Theme color"]) {
      const group = drawer.getByRole("radiogroup", { name, exact: true })
      const box = await group.boundingBox()
      assert.ok(box && box.width > 200, `${name} options have room (width ${box?.width})`)
    }
    const swatch = await drawer.getByRole("radio", { name: "Rose", exact: true }).boundingBox()
    assert.ok(swatch && swatch.width >= 20, `Swatches are visible (width ${swatch?.width})`)
    const managers = drawer.getByRole("radiogroup", { name: "Package manager" })
    await managers.getByRole("radio", { name: "bun" }).click()
    assert.equal(
      await managers.getByRole("radio", { name: "bun" }).getAttribute("aria-checked"),
      "true"
    )
    await drawer.getByRole("radio", { name: "Rose", exact: true }).click()
    assert.match(
      await drawer.getByRole("region", { name: "Setup command" }).first().innerText(),
      /^bunx .* --color rose /
    )
    const copy = await drawer
      .getByRole("button", { name: "Copy command", exact: true })
      .boundingBox()
    const panel = await drawer.boundingBox()
    assert.ok(copy && panel && copy.width < panel.width / 2, "Copy command is compact")
    await drawer.getByRole("button", { name: "Close project setup", exact: true }).click()
    await drawer.waitFor({ state: "detached" })
  })

  await check("No uncaught page errors", async () => {
    assert.deepEqual(pageErrors, [])
  })
} finally {
  await browser.close()
}

if (failures.length) {
  console.error(`\n${failures.length} overlay composition check(s) failed`)
  process.exit(1)
}
console.log("\nOverlay composition: all checks passed")
