import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

async function meanColorDifference(reference: Buffer, screenshot: Buffer) {
  const pixels = await sharp(screenshot).removeAlpha().raw().toBuffer();
  expect(pixels).toHaveLength(reference.length);
  let difference = 0;
  for (let index = 0; index < pixels.length; index++) {
    difference += Math.abs(reference[index] - pixels[index]);
  }
  return difference / pixels.length;
}

async function revealNavigation(page: Page) {
  await page.mouse.move(260, 350);
  await page.mouse.wheel(0, -84);
  await expect(page.locator(".orbit-nav")).toBeInViewport();
}

test("theme and language switch in place with a radioactive element open", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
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
  await page.goto("/");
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
test("only a selection changes the museum introduction; the recent revisions remain accessible", async ({ page }) => {
  await page.goto("/#oc-museum");
  const note = page.locator("[data-museum-note]");
  const paragraph = note.locator("p");
  const overview = await paragraph.innerText();
  const revisions = await note.locator(".oc-list a").allTextContents();
  const ru = page.locator('.oc-tile[data-symbol="Ru"]');
  await ru.hover();
  await expect(paragraph).toHaveText(overview);
  await ru.click();
  await expect(paragraph).toContainText("前端技术栈");
  await expect(note.locator(".oc-list a")).toHaveText(revisions);
  await page.locator(".oc-card-head button").click();
  await expect(paragraph).toHaveText(overview);
  await note.getByRole("link", { name: "查看全部文章" }).click();
  await expect(page.getByRole("heading", { name: "全部文章" })).toBeVisible();
  await expect(page.locator("main ol a").first()).toBeVisible();
});

test("the friendship map zooms on selection and keeps the region while switching editions", async ({ page }) => {
  await page.goto("/#oc-neighbours");
  const map = page.locator(".oc-friend-map");
  const mdn = map.locator('[data-shape="wide"]').getByRole("button", { name: /MDN/ });
  const note = page.locator("[data-friend-note]");
  const overview = await note.locator("p").innerText();
  const recent = await note.locator(".oc-list a").allTextContents();
  const label = mdn.locator("text").first();
  await label.hover();
  await expect(note.locator("p")).toHaveText(overview);
  await label.click();
  await expect(mdn).toHaveAttribute("aria-pressed", "true");
  await expect(note.locator("p")).toContainText("浏览器");
  await expect(note.locator(".oc-list a")).toHaveText(recent);
  await expect(map.getByRole("link", { name: "访问站点" })).toHaveAttribute("href", /developer\.mozilla/);
  const camera = map.locator('.oc-map-camera[data-sheet="wide"]');
  await expect.poll(() => camera.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBeCloseTo(2.65);
  await revealNavigation(page);
  const nav = page.locator(".orbit-nav");
  await nav.locator(".pw-appearance").click();
  await nav.getByRole("button", { name: "English" }).click();
  await expect(map.getByRole("link", { name: "Visit site" })).toBeVisible();
  await expect(mdn).toHaveAttribute("aria-pressed", "true");
  await map.getByRole("button", { name: "Full map" }).click();
  await expect(note.locator("p")).toContainText("home port");
  await expect(map).toHaveAttribute("data-focused", "false");
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = map.locator('[data-shape="tall"]').getByRole("button", { name: /MDN/ });
  await mobile.focus();
  await mobile.press("Enter");
  await expect(mobile).toHaveAttribute("aria-pressed", "true");
  await mobile.press("Escape");
  await expect(mobile).toHaveAttribute("aria-pressed", "false");
});

test("both entrance map editions inherit the inks and washes of the links directory", async ({ page, context }) => {
  const original = await context.newPage();
  await page.goto("/#oc-neighbours");
  await original.goto("/links");
  const inks = (chartPage: Page) =>
    chartPage.locator('.pw-chart[data-shape="wide"]').evaluate((svg) => {
      const styles = getComputedStyle(svg);
      const tint = document.querySelector(".pw-chart-tint")!;
      return [
        ...["--sea-ink", "--color-ink", "--color-moss-ink"].map((key) => styles.getPropertyValue(key)),
        getComputedStyle(tint).fillOpacity,
        getComputedStyle(svg.querySelector(".pw-chart-relief")!).opacity,
      ];
    });
  for (const edition of ["light", "dark"]) {
    const sheet = page.locator('.oc-map-window [data-shape="wide"]');
    const land = sheet.evaluate((el) => getComputedStyle(el).getPropertyValue("--chart-land").trim());
    expect(await land).toBe(edition === "light" ? "#fafbf9" : "#293437");
    await expect(sheet.locator(".pw-chart-title text")).toHaveText(["0", "50", "100", "里格 LEAGUES"]);
    await expect.poll(() => inks(page)).toEqual(await inks(original));
    await expect(page.locator(".oc-map-drawing > g[mask]")).toHaveCount(0);
    if (edition === "light") {
      await page.bringToFront();
      await revealNavigation(page);
      await page.locator(".orbit-nav .pw-appearance").click();
      await expect(page.locator("html")).toHaveAttribute("data-appearance", "dark");
      await original.reload();
      await expect(original.locator("html")).toHaveAttribute("data-appearance", "dark");
    }
  }
});

for (const initial of ["light", "dark"] as const) {
  test(`returning to the planet after switching from ${initial} never reveals the old surface`, async ({
    page,
    context,
    baseURL,
  }, testInfo) => {
    const targetFilm = initial === "light" ? "moon" : "day";
    await context.addCookies([{ name: "pw-appearance", value: initial, url: baseURL! }]);
    let releaseTiles!: () => void;
    const blocked = new Promise<void>((resolve) => {
      releaseTiles = resolve;
    });
    await page.route(new RegExp(`/orbit/belt/${targetFilm}-\\d+\\.webp`), async (route) => {
      await blocked;
      await route.continue();
    });
    const stage = page.locator(".orbit-stage");
    const canvas = stage.locator(".orbit-paint");
    const poster = stage.locator(".orbit-fallback");
    const toggle = page.locator(".orbit-nav .pw-appearance");
    const leave = async () => {
      await page.evaluate(() => window.scrollTo({ top: 1600, behavior: "instant" }));
      await expect(stage).not.toBeInViewport();
      await revealNavigation(page);
    };
    const returnToTop = () => page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

    try {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(stage).toHaveAttribute("data-ready", "true", { timeout: 15000 });
      const rotation = page.locator(".orbit-play");
      await rotation.click();
      await expect(rotation).toHaveAttribute("aria-pressed", "true");
      await expect(canvas).toHaveCSS("opacity", "1");
      const clip = { x: 240, y: 90, width: 80, height: 80 };
      const original = await sharp(await page.screenshot({ clip }))
        .removeAlpha()
        .raw()
        .toBuffer();

      await leave();
      await toggle.click();
      await returnToTop();
      await expect(canvas).toHaveCSS("opacity", "0");
      await expect(poster).toHaveCSS("opacity", "1");
      await expect(poster).toHaveCSS("background-image", new RegExp(`poster-${targetFilm}-`));
      releaseTiles();
      await expect(canvas).toHaveCSS("opacity", "1");
      expect(await meanColorDifference(original, await page.screenshot({ clip }))).toBeGreaterThan(20);
      await testInfo.attach(`returned-${targetFilm}`, { body: await stage.screenshot(), contentType: "image/png" });

      await leave();
      await toggle.click();
      await expect(canvas).toHaveCSS("opacity", "1");
      await returnToTop();
      // WebGL can round isolated channels differently when repainting the same surface.
      expect(await meanColorDifference(original, await page.screenshot({ clip }))).toBeLessThan(2);
    } finally {
      releaseTiles();
    }
  });
}

test("the forum sample plays once and the recent links open real discussions", async ({ page }) => {
  await page.goto("/");
  const section = page.locator('section[aria-labelledby="oc-forum"]');
  const scene = section.getByRole("article");
  const messages = scene.locator(".oc-exchange > li");
  await expect(scene).toHaveAttribute("data-playback", "waiting");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-playback", "playing");
  await expect(messages.last()).toHaveCSS("opacity", "1");
  await expect(scene).not.toHaveAttribute("data-playback", /.+/);
  await expect(messages).toHaveCount(3);
  await expect(scene.locator(".oc-spread li")).toHaveText(["1", "2", "4", "8"]);
  const firstBubble = await messages.first().elementHandle();
  await page.locator("#oc-museum").scrollIntoViewIfNeeded();
  await scene.scrollIntoViewIfNeeded();
  await revealNavigation(page);
  const nav = page.locator(".orbit-nav");
  await nav.locator(".pw-appearance").click();
  await nav.getByRole("button", { name: "English" }).click();
  await expect(scene.getByRole("heading")).toHaveText("How fast does a message spread?");
  await expect(section.locator(".oc-note p")).toContainText("Bring that passage to the forum");
  expect(await firstBubble?.evaluate((node) => node.isConnected)).toBe(true);
  await expect(scene).not.toHaveAttribute("data-playback", /.+/);
  const recent = section.locator(".oc-list a").first();
  const url = await recent.getAttribute("href");
  await recent.click();
  await expect(page).toHaveURL(new RegExp(url! + "$"));
});

test("the mobile forum sample is fully readable with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#oc-forum");
  const scene = page.locator(".oc-forum");
  const last = scene.locator(".oc-exchange > li").last();
  await expect(last).toHaveCSS("animation-name", "none");
  await expect(last).toHaveCSS("opacity", "1");
  expect(await scene.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight)).toBe(
    true,
  );
  await expect(page.getByRole("link", { name: "浏览交流区" })).toHaveAttribute("href", "/forum");
});

test("the invitation links to the repository and forum composer above the site directory", async ({ page }) => {
  await page.goto("/#oc-invitation");
  const footer = page.locator("#oc-invitation");
  const directory = page.getByRole("navigation", { name: "站点目录" });
  await expect(footer.getByRole("link", { name: "GitHub 仓库" })).toHaveAttribute(
    "href",
    "https://github.com/NEUP-Net-Depart/pioneer-wiki",
  );
  await expect(directory.getByRole("heading")).toHaveText(["博物", "社区", "参与建设", "构图原画"]);
  const columns = () => directory.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(await columns()).toBe(4);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await columns()).toBe(2);
  await footer.getByRole("link", { name: "申请友链" }).click();
  await expect(page).toHaveURL(/\/forum\/new$/);
  await expect(directory).toBeVisible();
  await expect(footer).toHaveCount(0);
});

test("the public home opens the selected museum topic and the full catalogue", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pioneer Wiki" })).toBeVisible();
  await expect(page.locator("#stage-title")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  await page.locator('.oc-tile[data-symbol="Ru"]').click();
  await page.locator(".oc-atlas-front h3 a").click();
  await expect(page).toHaveURL(/\/museum\?element=Ru#contents$/);
  await expect(page.locator("#contents")).toHaveAttribute("data-level", "element");
  await expect(page.locator("#atlas-specimen-topic")).toContainText("前端工程");
  await page.reload();
  await expect(page.locator("#atlas-specimen")).toHaveAttribute("data-element", "Ru");
  await page.goto("/");
  await page.getByRole("link", { name: "博物目录" }).click();
  await expect(page.locator("#contents")).toHaveAttribute("data-level", "overview");
  await expect(page.locator(".atlas-tile")).toHaveCount(118);
});

test("preview and legacy contents bookmarks resolve to their public destinations", async ({ page }) => {
  await page.goto("/dev/orbit#oc-forum");
  await expect(page).toHaveURL(/\/#oc-forum$/);
  await expect(page.locator("#oc-forum")).toBeInViewport();
  await page.goto("/#contents");
  await expect(page).toHaveURL(/\/museum#contents$/);
  await expect(page.locator("#contents")).toBeInViewport();
});

test("all five home indexes open the section body directly with one shared directory", async ({ page }) => {
  for (const [id, path] of [
    ["wiki", "/museum#contents"],
    ["links", "/links"],
    ["members", "/members"],
    ["forum", "/forum"],
    ["chronicles", "/chronicles"],
  ]) {
    await page.goto("/");
    await page.locator(`.orbit-nav [data-quick="${id}"]:visible`).click();
    await expect(page).toHaveURL((url) => url.pathname + url.hash === path);
    await expect(page.locator(id === "wiki" ? "#contents" : `main [data-part="${id}"] > header`)).toBeInViewport();
    await expect(page.locator("#stage-title, .pw-overture, #oc-invitation")).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "站点目录" })).toHaveCount(1);
  }
});

test("the home and section pages share their paper, ink and browser theme across navigation", async ({ page }) => {
  await page.goto("/forum");
  for (const [mode, background, ink, chrome] of [
    ["light", "rgb(248, 248, 243)", "rgb(28, 41, 43)", "#f8f8f3"],
    ["dark", "rgb(0, 0, 0)", "rgb(228, 231, 229)", "#000000"],
  ]) {
    if (mode === "dark") await page.locator("header .pw-appearance:visible").click();
    let scrollbar: string | undefined;
    for (const path of ["/", "/links", "/forum"]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-appearance", mode);
      await expect(page.locator(path === "/" ? ".orbit-demo" : "body")).toHaveCSS("background-color", background);
      await expect(page.locator("body")).toHaveCSS("color", ink);
      const viewport = page.locator("html");
      await expect(viewport).toHaveCSS("scrollbar-width", "thin");
      await expect(viewport).toHaveCSS("scrollbar-gutter", "stable");
      const colors = await viewport.evaluate((el) => getComputedStyle(el).scrollbarColor);
      scrollbar ??= colors;
      expect(colors).toBe(scrollbar);
      expect(colors.endsWith(background)).toBe(true);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", chrome);
    }
  }
});

test("inner navigation uses the home scroll gestures and a solid theme background", async ({ page }) => {
  await page.goto("/");
  await page.locator('.orbit-left [data-quick="links"]').click();
  const nav = page.locator("header.orbit-nav");
  await expect(nav).toHaveCount(1);
  await expect(nav).toHaveCSS("background-color", "rgb(248, 248, 243)");
  await expect(nav).toHaveCSS("border-bottom-color", "rgb(193, 204, 202)");
  await expect(page.locator('main [data-part="links"] > header')).toBeInViewport();
  await page.mouse.move(12, 500);
  await page.mouse.wheel(0, 600);
  await expect(nav).not.toBeInViewport();
  await page.evaluate(() => window.scrollBy(0, -50));
  await expect(nav).not.toBeInViewport();
  await page.mouse.wheel(0, -120);
  await expect(nav).toBeInViewport();
  await nav.locator(".pw-appearance").click();
  await expect(nav).toHaveCSS("background-color", "rgb(0, 0, 0)");
  await expect(nav).toHaveCSS("border-bottom-color", "rgb(59, 69, 72)");
  await page.setViewportSize({ width: 390, height: 844 });
  await nav.locator("summary").click();
  await nav.locator('.orbit-mobile-menu [data-quick="members"]').click();
  await expect(page).toHaveURL(/\/members$/);
  await expect(nav.locator("details")).not.toHaveAttribute("open");
  await nav.locator('button[aria-haspopup="menu"]').click();
  await page.getByRole("menuitem", { name: "回首页" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/");
});

test("the museum keeps the family and element camera while sharing the spectral card", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "完整周期表" }).click();
  const atlas = page.locator("#contents");
  const mesh = atlas.locator(".atlas-mesh");
  const target = mesh.locator('[data-symbol="Tc"]');
  await target.click();
  await expect(atlas).toHaveAttribute("data-level", "family");
  await expect(mesh).toHaveCSS("transform", /matrix\(1\.42/);
  const tc = atlas.locator('[data-inspect="Tc"]');
  const mn = atlas.locator('[data-inspect="Mn"]');
  await tc.click();
  await expect(atlas).toHaveAttribute("data-level", "family");
  await expect(tc).toHaveAttribute("aria-pressed", "true");
  const familyCamera = await mesh.evaluate((el) => getComputedStyle(el).transform);
  await mn.focus();
  await page.keyboard.press("Enter");
  await expect(mn).toBeFocused();
  await expect(mesh).not.toHaveCSS("transform", familyCamera);
  await expect(mesh).toHaveCSS("transform", /matrix\(1\.42/);
  const centeredMn = mesh.locator('[data-symbol="Mn"]');
  await expect
    .poll(() =>
      centeredMn.evaluate((el) => {
        const frame = el.closest(".atlas-viewport")!.getBoundingClientRect();
        const tile = el.getBoundingClientRect();
        return Math.abs(tile.top + tile.height / 2 - frame.top - frame.height / 2);
      }),
    )
    .toBeLessThan(2);
  await expect(tc).toHaveAttribute("aria-pressed", "false");
  await target.click();
  await expect(tc).toHaveAttribute("aria-pressed", "true");
  await expect(mesh).toHaveCSS("transform", /matrix\(1\.42/);
  await tc.focus();
  await page.keyboard.press("Space");
  await expect(mesh).toHaveCSS("transform", /matrix\(2\.85/);
  const card = atlas.locator(".oc-atlas-front");
  await expect(card).toHaveAttribute("data-radioactive", "true");
  await expect(card.locator(".oc-type-tracks")).toBeVisible();
  await expect(target).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.locator("header .pw-appearance").click();
  await expect(target).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(card.locator(".oc-edge-tracks")).toHaveCSS("opacity", "1");
  await page.locator("header").getByRole("button", { name: "English" }).click();
  await expect(card).toHaveAttribute("data-element", "Tc");
  await target.click();
  await expect(atlas).toHaveAttribute("data-level", "family");
  await expect(mesh).toHaveCSS("transform", /matrix\(1\.42/);
  await expect(tc).toBeFocused();
  await expect(card).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(atlas).toHaveAttribute("data-level", "overview");
});

test("a fresh family visit requires two taps on the same element", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/museum");
    const atlas = page.locator("#contents");
    await atlas.locator(".atlas-index-row").first().tap();
    const row = atlas.locator("[data-inspect]").first();
    await row.tap();
    await expect(row).toHaveAttribute("aria-pressed", "true");
    await expect(atlas.locator(".oc-atlas-front")).toHaveCount(0);
    await row.tap();
    await expect(atlas).toHaveAttribute("data-level", "element");
    await atlas.locator(".atlas-symbol-back").tap();
    await expect(atlas).toHaveAttribute("data-level", "family");
    await expect(atlas.locator(".oc-atlas-front")).toHaveCount(0);
    await row.tap();
    await expect(atlas).toHaveAttribute("data-level", "family");
  } finally {
    await context.close();
  }
});
