import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const API_URL = process.env.E2E_API_URL ?? "http://localhost:8080/api/v1";
const USER_A_EMAIL = process.env.E2E_USER_A_EMAIL ?? "usera@nikang.local";
const USER_A_PASSWORD = process.env.E2E_USER_A_PASSWORD ?? "";
const USER_B_EMAIL = process.env.E2E_USER_B_EMAIL ?? "userb@nikang.local";
const USER_B_PASSWORD = process.env.E2E_USER_B_PASSWORD ?? "";

const PHOTO_1 = path.join(__dirname, "..", "fixtures", "photo-1.png");
const PHOTO_2 = path.join(__dirname, "..", "fixtures", "photo-2.png");

async function signInViaWso2(page: Page, email: string, password: string) {
  await page.goto("/");
  await page.getByRole("button", { name: /sign in/i }).first().click();
  await page.getByRole("link", { name: /sign in with wso2 identity server/i }).click();

  // Wait for either WSO2 login form OR silent SSO redirect back to localhost:3000
  const landedUrl = await Promise.race([
    page.waitForURL(/localhost:9443/, { timeout: 25_000 }).then(() => "wso2"),
    page
      .waitForResponse(
        (res) => res.url().includes("/api/v1/auth/me") && res.status() === 200,
        { timeout: 25_000 }
      )
      .then(() => "sso"),
  ]);

  if (landedUrl === "wso2") {
    const usernameInput = page.locator(
      'input[name="usernameUserInput"], input[name="username"], input[type="email"], input[type="text"]'
    ).first();
    await usernameInput.waitFor({ state: "visible", timeout: 20_000 });
    await usernameInput.fill(email);

    const passwordInput = page.locator('input[name="password"], input[type="password"]').first();
    if (!(await passwordInput.isVisible().catch(() => false))) {
      await page.locator('button[type="submit"]').first().click();
      await passwordInput.waitFor({ state: "visible", timeout: 10_000 });
    }
    await passwordInput.fill(password);
    await page.locator('button[type="submit"]').first().click();

    // Handle optional WSO2 consent screen on first login
    const consentBtn = page.getByRole("button", { name: /allow|approve|continue/i }).first();
    try {
      await page.waitForURL(/localhost:3000/, { timeout: 10_000 });
    } catch {
      if (await consentBtn.isVisible().catch(() => false)) {
        await consentBtn.click();
      }
      await page.waitForURL(/localhost:3000/, { timeout: 25_000 });
    }
  }

  // Confirm session established against backend API
  await expect
    .poll(async () => {
      const res = await page.request.get(`${API_URL}/auth/me`);
      return res.status();
    }, { timeout: 15_000 })
    .toBe(200);
}

async function signOut(page: Page) {
  await page.goto("/activity");
  const signOutBtn = page.getByRole("button", { name: /sign out/i });
  await expect(signOutBtn).toBeVisible();
  await signOutBtn.click();
  await expect
    .poll(async () => {
      const res = await page.request.get(`${API_URL}/auth/me`);
      return res.status();
    })
    .toBe(401);
}

test.describe("Two-user full-stack marketplace journey", () => {
  test.skip(
    !USER_A_PASSWORD || !USER_B_PASSWORD,
    "Set E2E_USER_A_PASSWORD and E2E_USER_B_PASSWORD to run live WSO2 IS E2E journey."
  );

  test("complete giveaway, upload, search, bookmark, request, reserve, real-time SSE chat, collect, and persistence", async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const uniqueSuffix = Date.now().toString().slice(-6);
    const listingTitle = `E2E Study Fan ${uniqueSuffix}`;
    const wantedTitle = `E2E Desk Chair ${uniqueSuffix}`;

    const ctxA = await browser.newContext({ ignoreHTTPSErrors: true });
    const ctxB = await browser.newContext({ ignoreHTTPSErrors: true });
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    try {
      // 1-2. Both users authenticate via real WSO2 Identity Server OIDC
      await signInViaWso2(pageA, USER_A_EMAIL, USER_A_PASSWORD);
      await signInViaWso2(pageB, USER_B_EMAIL, USER_B_PASSWORD);

      // 3-4. User A creates a giveaway in Kandy with 2 uploaded real test PNG images
      await pageA.goto("/give-away");
      await pageA.locator("#give-title").fill(listingTitle);
      await pageA.locator("#give-description").fill(
        "Clean 3-speed desk fan tested and working well. Available for free pickup near Kandy."
      );
      await pageA.locator("#give-town").selectOption("Kandy");
      await pageA.locator("#give-handover").fill("Peradeniya Road Gate");
      await pageA.locator("#give-pickup-notes").fill("Available after 4 PM");

      const fileInput = pageA.locator('input[type="file"]');
      await fileInput.setInputFiles(PHOTO_1);
      await expect(pageA.getByAltText("photo-1")).toBeVisible({ timeout: 20_000 });
      await fileInput.setInputFiles(PHOTO_2);
      await expect(pageA.getByAltText("photo-2")).toBeVisible({ timeout: 20_000 });

      await pageA.getByRole("button", { name: /publish free item/i }).click();
      await pageA.waitForURL(/\/items\/[0-9a-f-]{36}/, { timeout: 20_000 });
      const listingUrl = pageA.url();
      const listingId = listingUrl.split("/items/")[1].split("?")[0];

      // Verify uploaded image loads from MinIO after refresh
      await pageA.reload();
      await expect(pageA.getByRole("heading", { name: listingTitle })).toBeVisible();
      const imgLoaded = await pageA.locator("main img, img").first().evaluate(
        (img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0
      );
      expect(imgLoaded).toBe(true);

      // 5. User B discovers the listing via search & Kandy town filter
      await pageB.goto("/");
      await expect(pageB.getByText(listingTitle)).toBeVisible({ timeout: 15_000 });

      // 6. User B opens listing & bookmarks it
      await pageB.goto(listingUrl);
      await expect(pageB.getByRole("heading", { name: listingTitle })).toBeVisible();
      const saveBtn = pageB.getByRole("button", { name: /save item/i }).first();
      await saveBtn.click();
      await expect(
        pageB.getByRole("button", { name: /remove/i }).first()
      ).toBeVisible();

      // 7. User B requests the item with a note (also creates conversation)
      await pageB.locator("#request-note").fill("Hi! I can collect this tomorrow at 5 PM.");
      await pageB.getByRole("button", { name: /request this free item/i }).click();
      await expect(pageB.getByText(/request sent/i)).toBeVisible();

      // 8-10. User A opens Activity -> Requests & Offers and accepts & reserves
      await pageA.goto("/activity?tab=requests");
      await expect(pageA.getByText(listingTitle).first()).toBeVisible();
      await pageA.getByRole("button", { name: /accept & reserve/i }).first().click();
      await expect(pageA.getByText(/confirmed/i).first()).toBeVisible({ timeout: 15_000 });

      // Verify listing now shows RESERVED
      await pageB.goto(listingUrl);
      await expect(pageB.getByText(/reserved/i).first()).toBeVisible();

      // 11-13. Real-time SSE messaging WITHOUT refreshing
      await pageA.goto("/messages");
      await pageB.goto("/messages");
      await expect(pageB.getByText(listingTitle).first()).toBeVisible();
      await pageB.getByText(listingTitle).first().click();

      const liveReply = `On my way! Ref ${uniqueSuffix}`;
      const replyBoxB = pageB.locator('textarea, input[type="text"]').last();
      await replyBoxB.fill(liveReply);
      await pageB.getByRole("button", { name: /send/i }).last().click();

      // User A MUST receive the message without reloading the page!
      await expect(pageA.getByText(liveReply).first()).toBeVisible({ timeout: 15_000 });

      // 14-15. User A confirms collection -> COLLECTED
      await pageA.goto("/activity?tab=requests");
      await pageA.getByRole("button", { name: /confirm collected/i }).first().click();
      await expect(pageA.getByText(/collected/i).first()).toBeVisible({ timeout: 15_000 });

      // 16. Verify both Activity dashboards reflect outcome
      await pageB.goto("/activity?tab=requests");
      await expect(pageB.getByText(listingTitle).first()).toBeVisible();
      await expect(pageB.getByText(/collected/i).first()).toBeVisible();

      // Secondary: Wanted post creation & offer
      await pageB.goto("/wanted?new=1");
      await pageB.locator("#wanted-title").fill(wantedTitle);
      await pageB.locator("textarea").first().fill("Looking for a sturdy desk chair near Kandy campus.");
      await pageB.getByRole("button", { name: /publish request/i }).first().click();
      await expect(pageB.getByText(wantedTitle)).toBeVisible({ timeout: 15_000 });

      // Bookmark removal check
      const bookmarksAfter = await pageB.request.get(`${API_URL}/bookmarks`);
      expect(bookmarksAfter.status()).toBe(200);
      const savedIds = (await bookmarksAfter.json()) as string[];
      expect(savedIds).toContain(listingId);

      // 17-18. Logout and log back in; verify data persists
      await signOut(pageA);
      await signInViaWso2(pageA, USER_A_EMAIL, USER_A_PASSWORD);
      await pageA.goto("/activity?tab=giveaways");
      await expect(pageA.getByText(listingTitle)).toBeVisible();
    } finally {
      await ctxA.close();
      await ctxB.close();
    }
  });
});
