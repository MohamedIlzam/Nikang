import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "desktop-1920", width: 1920, height: 1080 },
] as const;

const ROUTES = ["/", "/wanted", "/give-away", "/activity", "/messages"] as const;

for (const vp of VIEWPORTS) {
  test(`no horizontal overflow or runtime errors at ${vp.name}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Overflow on ${route} at ${vp.name}`).toBeLessThanOrEqual(2);
    }

    expect(errors).toEqual([]);
  });
}

test("supports light/dark toggle and trilingual switching", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");

  // Theme toggle
  const themeBtn = page.getByRole("button", { name: /switch to (dark|light) mode/i }).first();
  await themeBtn.click();
  const isDarkAfterToggle = await page.evaluate(() =>
    document.documentElement.classList.contains("dark")
  );
  await themeBtn.click();
  const isDarkAfterSecondToggle = await page.evaluate(() =>
    document.documentElement.classList.contains("dark")
  );
  expect(isDarkAfterToggle).not.toBe(isDarkAfterSecondToggle);

  // Language switcher (Sinhala + Tamil)
  const langBtn = page.getByRole("button", { name: /EN|සිං|தமிழ்|language/i }).first();
  if (await langBtn.isVisible().catch(() => false)) {
    await langBtn.click();
    const siOption = page.getByText("සිංහල").first();
    if (await siOption.isVisible().catch(() => false)) {
      await siOption.click();
      await expect(page.locator("body")).toContainText("බලන්න");
    }

    const langBtnTa = page.getByRole("button", { name: /EN|සිං|தமிழ்|language/i }).first();
    await langBtnTa.click();
    const taOption = page.getByText("தமிழ்").first();
    if (await taOption.isVisible().catch(() => false)) {
      await taOption.click();
      await expect(page.locator("body")).toContainText("பார்க்க");
      const overflowTa = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflowTa, "Horizontal overflow in Tamil layout").toBeLessThanOrEqual(2);
    }
  }
});
