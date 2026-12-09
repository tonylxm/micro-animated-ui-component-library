import { expect, test, type Page } from "@playwright/test"

async function noConsoleErrors(page: Page) {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  return errors
}

test("every panel renders at phone width with no sideways scroll", async ({ page }) => {
  const errors = await noConsoleErrors(page)
  await page.goto("/")
  for (const name of ["Button", "Tabs", "Segmented control", "Skeleton", "Menu", "Motion lab"]) {
    await page.getByRole("tab", { name, exact: true }).first().click()
    await expect(page.getByRole("tabpanel", { name, exact: true })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow, `${name} overflows`).toBe(0)
  }
  expect(errors).toEqual([])
})

test("segmented control keeps one choice and works by keyboard", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("tab", { name: "Segmented control" }).click()
  const range = page.getByRole("group", { name: "Date range" })
  const month = range.getByRole("button", { name: "Month" })
  const quarter = range.getByRole("button", { name: "Quarter" })

  await month.click()
  await month.click()
  await expect(month).toHaveAttribute("aria-pressed", "true")

  await month.focus()
  await page.keyboard.press("ArrowRight")
  await expect(quarter).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(quarter).toHaveAttribute("aria-pressed", "true")
  await expect(month).toHaveAttribute("aria-pressed", "false")
})

test("theme toggle flips the page and remembers the choice", async ({ page }) => {
  await page.goto("/")
  const toggle = page.getByRole("button", { name: "Dark theme" })
  const html = page.locator("html")
  const before = await html.evaluate((el) => el.classList.contains("dark"))

  await toggle.click()
  await expect.poll(() => html.evaluate((el) => el.classList.contains("dark"))).toBe(!before)
  await expect(toggle).toHaveAttribute("aria-pressed", String(!before))

  await page.reload()
  expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(!before)
})

test.describe("theme toggle without motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("switches at once with no view transition", async ({ page }) => {
    await page.goto("/")
    const html = page.locator("html")
    const before = await html.evaluate((el) => el.classList.contains("dark"))
    await page.getByRole("button", { name: "Dark theme" }).click()
    expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(!before)
  })
})

test("tabs move by arrow keys", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("tab", { name: "Button" }).focus()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("tab", { name: "Tabs", exact: true })).toHaveAttribute("aria-selected", "true")
})

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("drops movement, keeps the change", async ({ page }) => {
    await page.goto("/")
    const indicator = page.locator("[data-slot=tabs-indicator]").first()
    await expect(indicator).toHaveCSS("transition-property", "none")

    await page.getByRole("tab", { name: "Segmented control" }).click()
    const pill = page.locator("[data-slot=sliding-indicator]").first()
    await expect(pill).toHaveCSS("transition-property", "none")

    await page.getByRole("tab", { name: "Skeleton" }).click()
    await page.getByRole("button", { name: "Reload" }).click()
    const skeleton = page.locator("[data-slot=skeleton]").first()
    await expect(skeleton).toBeVisible()
    await expect(skeleton).toHaveCSS("animation-name", "none")
  })
})

test("skeleton box keeps its size when content arrives", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("tab", { name: "Skeleton" }).click()
  const panel = page.getByRole("tabpanel", { name: "Skeleton" })
  const box = panel.locator(".rounded-xl.border.p-3")
  await expect(panel.locator("[data-slot=skeleton]").first()).toBeVisible()
  const loading = await box.boundingBox()
  await expect(panel.getByText("Ada Lovelace")).toBeVisible()
  const loaded = await box.boundingBox()
  expect(loaded?.height).toBe(loading?.height)
})

test("a sliding pill never leaves its control mid-move", async ({ page }) => {
  await page.goto("/")
  const tabs = page.getByRole("tab")
  await tabs.first().click()
  await page.waitForTimeout(500)

  const overshoot = await page.evaluate(async () => {
    const list = document.querySelector("[data-slot=tabs-list]")!
    const pill = document.querySelector("[data-slot=tabs-indicator]")!
    const all = document.querySelectorAll<HTMLElement>("[data-slot=tabs-tab]")
    let worst = 0
    const timer = setInterval(() => {
      const out = pill.getBoundingClientRect().right - list.getBoundingClientRect().right
      worst = Math.max(worst, out)
    }, 8)
    all[all.length - 1].click()
    await new Promise((r) => setTimeout(r, 700))
    clearInterval(timer)
    return worst
  })
  expect(overshoot).toBeLessThanOrEqual(0)
})

test("theme toggle stays top right at phone width", async ({ page }) => {
  await page.goto("/")
  const toggle = (await page.getByRole("button", { name: "Dark theme" }).boundingBox())!
  const title = (await page.getByRole("heading", { name: "Tactile UI" }).boundingBox())!
  const viewport = page.viewportSize()!
  expect(toggle.y).toBeLessThan(title.y + title.height)
  expect(viewport.width - (toggle.x + toggle.width)).toBeLessThanOrEqual(24)
})

// A quick tap must show the press-in, and must let go soon after: not flash past, not stay stuck.
async function sampleTap(page: Page, act: () => Promise<void>) {
  const button = page.getByRole("button", { name: "Save changes" })
  await button.evaluate((node) => {
    const samples: { t: number; scale: number; down: boolean }[] = []
    ;(window as unknown as { __tap: typeof samples }).__tap = samples
    const tick = () => {
      const scale = getComputedStyle(node).scale
      samples.push({
        t: performance.now(),
        scale: scale === "none" ? 1 : parseFloat(scale),
        down: node.hasAttribute("data-down"),
      })
      requestAnimationFrame(tick)
    }
    tick()
  })
  await act()
  await page.waitForTimeout(600)
  const samples = await page.evaluate(
    () => (window as unknown as { __tap: { t: number; scale: number; down: boolean }[] }).__tap
  )
  const down = samples.filter((s) => s.down)
  return {
    minScale: Math.min(...samples.map((s) => s.scale)),
    heldMs: down.length ? down[down.length - 1].t - down[0].t : 0,
    stuck: samples[samples.length - 1].down,
  }
}

test("a quick click presses in for a visible moment, then lets go", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Save changes" })
  const box = (await button.boundingBox())!
  const result = await sampleTap(page, async () => {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.waitForTimeout(15)
    await page.mouse.up()
  })
  expect(result.minScale).toBeLessThan(0.985)
  expect(result.heldMs).toBeGreaterThan(45)
  expect(result.heldMs).toBeLessThan(250)
  expect(result.stuck).toBe(false)
})

test("a touch tap presses in, then lets go without lingering", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Save changes" })
  const box = (await button.boundingBox())!
  const result = await sampleTap(page, () =>
    page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  )
  expect(result.minScale).toBeLessThan(0.985)
  expect(result.heldMs).toBeGreaterThan(45)
  expect(result.heldMs).toBeLessThan(250)
  expect(result.stuck).toBe(false)
})

test("copy button: repeated taps keep 'Copied' for 1.5s after the last one", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/")
  const copy = page.getByRole("button", { name: /^(Copy|Copied)$/ })
  const width = (await copy.boundingBox())!.width

  await copy.click()
  await expect(copy).toHaveText("Copied")
  await page.waitForTimeout(1000)
  await copy.click()
  // The first tap's timer would fire at 1.5s; it must not, because the second tap restarted it.
  await page.waitForTimeout(900)
  await expect(copy).toHaveText("Copied")
  await expect(copy).toHaveText("Copy", { timeout: 1500 })
  expect((await copy.boundingBox())!.width).toBe(width)
})

// A pending button must look the same until the wait is long enough to notice, then overlay a spinner
// without changing size. A fast answer (an error, a spam click) shows nothing at all.
async function samplePending(page: Page, name: string, act: () => Promise<void>, ms: number) {
  const button = page.getByRole("button", { name, exact: true })
  await button.evaluate((node) => {
    const samples: { busy: boolean; button: number; label: number; spinner: number; width: number; text: string }[] = []
    ;(window as unknown as { __pending: typeof samples }).__pending = samples
    const tick = () => {
      const label = node.querySelector("[data-slot=button-label]")
      const spinner = node.querySelector("[data-slot=button-spinner]")
      samples.push({
        busy: node.getAttribute("aria-busy") === "true",
        button: Number(getComputedStyle(node).opacity),
        label: label ? Number(getComputedStyle(label).opacity) : 1,
        spinner: spinner ? Number(getComputedStyle(spinner).opacity) : 0,
        // Layout width: the press scale is a transform and is meant to change the drawn box.
        width: (node as HTMLElement).offsetWidth,
        text: node.textContent ?? "",
      })
      requestAnimationFrame(tick)
    }
    tick()
  })
  await act()
  await page.waitForTimeout(ms)
  return page.evaluate(
    () =>
      (window as unknown as {
        __pending: { busy: boolean; button: number; label: number; spinner: number; width: number; text: string }[]
      }).__pending
  )
}

test("a quick pending round trip shows no change at all", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Quick send", exact: true })
  const samples = await samplePending(page, "Quick send", () => button.click(), 700)
  expect(samples.some((s) => s.busy), "never went pending").toBe(true)
  expect(Math.min(...samples.map((s) => s.button))).toBe(1)
  expect(Math.min(...samples.map((s) => s.label))).toBe(1)
  expect(Math.max(...samples.map((s) => s.spinner))).toBe(0)
  expect(new Set(samples.map((s) => s.width)).size).toBe(1)
  expect(new Set(samples.map((s) => s.text)).size).toBe(1)
})

test("a slow pending button overlays a spinner, keeps its size, name and focus", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Slow send", exact: true })
  const layoutWidth = () => button.evaluate((node) => (node as HTMLElement).offsetWidth)
  const width = await layoutWidth()
  await button.focus()
  await page.keyboard.press("Enter")

  await expect(button).toHaveAttribute("aria-busy", "true")
  await expect(button).toBeFocused()
  await expect(button.locator("[data-slot=button-spinner]")).toHaveCSS("opacity", "1")
  await expect(button.locator("[data-slot=button-label]")).toHaveCSS("opacity", "0")
  expect(await layoutWidth()).toBe(width)

  await expect(button).not.toHaveAttribute("aria-busy", "true", { timeout: 3000 })
  await expect(button.locator("[data-slot=button-label]")).toHaveCSS("opacity", "1")
})

test("a pending button ignores more clicks and Enter in its form", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Slow send", exact: true })
  const count = page.getByLabel("Slow send count")
  await expect(count).toHaveText("0")

  await button.click()
  // force: Playwright waits for aria-disabled buttons to enable, a person tapping again does not.
  await button.click({ force: true })
  await button.click({ force: true })
  await page.getByLabel("Slow send note").press("Enter")
  await expect(count).toHaveText("1")

  await expect(button).not.toHaveAttribute("aria-busy", "true", { timeout: 3000 })
  await button.click()
  await expect(count).toHaveText("2")
})

test.describe("pending without motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("the spinner does not spin", async ({ page }) => {
    await page.goto("/")
    const button = page.getByRole("button", { name: "Slow send", exact: true })
    await button.click()
    const spinner = button.locator("[data-slot=button-spinner] svg")
    await expect(spinner).toBeVisible()
    await expect(spinner).toHaveCSS("animation-name", "none")
  })
})

// Its border is the same colour as its fill. With bg-clip-padding the two antialias separately at
// fractional zoom (125%, 150%) and the page shows through as a light line along the bottom edge.
test("default button fills under its border, so zoom shows no seam", async ({ page }) => {
  await page.goto("/")
  const button = page.getByRole("button", { name: "Save changes" })
  await expect(button).toHaveCSS("background-clip", "border-box")
  const outline = page.getByRole("button", { name: "Outline" })
  await expect(outline).toHaveCSS("background-clip", "padding-box")
})

test("menu opens from its trigger, closes on Escape, outside click and link click", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("tab", { name: "Menu", exact: true }).click()
  const trigger = page.getByRole("button", { name: "Menu", exact: true })
  const menu = page.getByRole("menu")
  await expect(trigger).toHaveCSS("user-select", "none")
  await expect(trigger).toHaveCSS("touch-action", "manipulation")

  await trigger.click()
  await expect(menu).toBeVisible()
  await expect(menu.getByRole("menuitem", { name: "Work" })).toHaveAttribute("aria-current", "page")
  await page.keyboard.press("Escape")
  await expect(menu).toHaveCount(0)
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(menu).toBeVisible()
  await page.getByRole("heading", { name: "Tactile UI" }).click()
  await expect(menu).toHaveCount(0)

  await trigger.click()
  await menu.getByRole("menuitem", { name: "Services" }).click()
  await expect(menu).toHaveCount(0)
})

test("menu never sticks under rapid toggling", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("tab", { name: "Menu", exact: true }).click()
  const trigger = page.getByRole("button", { name: "Menu", exact: true })
  const menu = page.getByRole("menu")

  for (let i = 0; i < 5; i++) {
    await trigger.click({ delay: 0 })
    await page.waitForTimeout(40)
  }
  await expect(trigger).toHaveAttribute("data-popup-open", "")
  await expect(menu).toHaveCSS("opacity", "1")

  for (let i = 0; i < 4; i++) {
    await trigger.click({ delay: 0 })
    await page.waitForTimeout(40)
  }
  await expect(trigger).toHaveAttribute("data-popup-open", "")
  await trigger.click()
  await expect(menu).toHaveCount(0)
  await expect(trigger).not.toHaveAttribute("data-popup-open")
})

test.describe("menu without motion", () => {
  test.use({ reducedMotion: "reduce" })

  test("fades only: no drop, scale, stagger or bar rotation", async ({ page }) => {
    await page.goto("/")
    await page.getByRole("tab", { name: "Menu", exact: true }).click()
    const trigger = page.getByRole("button", { name: "Menu", exact: true })
    await expect(trigger.locator("path").first()).toHaveCSS("transition-duration", "0s")

    await trigger.evaluate(() => {
      const seen: string[] = []
      ;(window as unknown as { __moved: string[] }).__moved = seen
      const tick = () => {
        const popup = document.querySelector("[data-slot=menu-popup]")
        if (popup) {
          const els = [popup, ...popup.querySelectorAll("[data-slot=menu-link]")]
          for (const el of els) {
            const { translate, scale } = getComputedStyle(el)
            if (translate !== "none" || scale !== "none") seen.push(`${translate} ${scale}`)
          }
        }
        requestAnimationFrame(tick)
      }
      tick()
    })
    await trigger.click()
    await page.waitForTimeout(300)
    await trigger.click()
    await page.waitForTimeout(250)
    expect(await page.evaluate(() => (window as unknown as { __moved: string[] }).__moved)).toEqual([])
  })
})
