import { expect, test, type Page } from "@playwright/test";

async function revealNavigation(page: Page) {
  await page.mouse.move(260, 350);
  await page.mouse.wheel(0, -84);
  await expect(page.locator(".orbit-nav")).toBeInViewport();
}

test("theme and language switch in place with a radioactive element open", async ({ page }) => {
  await page.goto("/dev/orbit");
  const atlas = page.locator(".oc-atlas");
  const tile = atlas.locator('[data-symbol="Tc"]');
  await tile.click();
  const card = atlas.locator(".oc-atlas-front");
  await expect(card).toHaveAttribute("data-element", "Tc");
  const original = await card.elementHandle();
  await revealNavigation(page);
  const nav = page.locator(".orbit-nav");
  await nav.locator(".pw-appearance").click();
  await expect(page.locator("html")).toHaveAttribute("data-appearance", "dark");
  await nav.getByRole("button", { name: "English" }).click();
  await expect(card.getByRole("heading")).toHaveAccessibleName("Transport & congestion control");
  await expect(nav.locator('[aria-busy="true"]')).toHaveCount(0);
  await expect(tile).toHaveAttribute("aria-expanded", "true");
  await nav.getByRole("button", { name: "中文" }).click();
  await nav.locator(".pw-appearance").click();
  await expect(card.getByRole("heading")).toHaveAccessibleName("传输与拥塞控制");
  await expect(nav.locator('[aria-busy="true"]')).toHaveCount(0);
  expect(await original?.evaluate((node) => node.isConnected)).toBe(true);
  await card.getByRole("button", { name: "收起元素卡" }).click();
  await revealNavigation(page);
  await nav.getByRole("button", { name: "English" }).click();
  await nav.locator(".pw-appearance").click();
  await expect(card).toHaveCount(0);
  await expect(atlas.locator(".oc-readout-symbol")).toHaveText("Tc");
});

test("opening the mobile language menu preserves the far side of the table", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dev/orbit");
  const scroll = page.locator(".oc-table-scroll");
  await scroll.evaluate((n) => {
    n.scrollLeft = n.scrollWidth;
  });
  const og = page.locator('.oc-tile[data-symbol="Og"]');
  await og.click();
  const before = await scroll.evaluate((n) => n.scrollLeft);
  await revealNavigation(page);
  const menu = page.locator(".orbit-mobile-menu");
  await menu.locator("summary").click();
  const card = page.locator('.oc-atlas-front[data-element="Og"]');
  await expect(card).toBeVisible();
  await menu.getByRole("button", { name: "English" }).click();
  await expect(card.getByRole("heading")).toHaveAccessibleName("Theatre, dance & live performance");
  await expect(menu.locator('[aria-busy="true"]')).toHaveCount(0);
  await menu.locator("summary").click();
  await page.locator(".orbit-nav .pw-appearance").click();
  await expect(card).toBeVisible();
  expect(await scroll.evaluate((n) => n.scrollLeft)).toBe(before);
});

test("the foil covers the font's actual ink bounds, including tall f and overhanging serifs", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/dev/orbit");
  for (const symbol of ["Hf", "Ag", "Hg", "W", "Og"]) {
    await page.locator(`.oc-tile[data-symbol="${symbol}"]`).click();
    const glyph = page.locator(".oc-foil-ink");
    const margins = await glyph.evaluate(async (el) => {
      await document.fonts.ready;
      const style = getComputedStyle(el);
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
      context.letterSpacing = style.letterSpacing;
      const ink = context.measureText(el.textContent ?? "");
      const marker = document.createElement("span");
      marker.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      el.appendChild(marker);
      const baseline = marker.getBoundingClientRect().top;
      marker.remove();
      const rect = el.getBoundingClientRect();
      const originX = rect.left + parseFloat(style.paddingLeft);
      return [
        originX - ink.actualBoundingBoxLeft - rect.left,
        rect.right - originX - ink.actualBoundingBoxRight,
        baseline - ink.actualBoundingBoxAscent - rect.top,
        rect.bottom - baseline - ink.actualBoundingBoxDescent,
      ];
    });
    expect(Math.min(...margins), symbol).toBeGreaterThanOrEqual(0);
    await page.locator(".oc-card-head button").click();
  }
});
